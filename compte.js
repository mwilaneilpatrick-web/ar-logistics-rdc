// Page « Mon compte » : inscription (personne physique ou morale), connexion, profil, commandes.
(function () {
  "use strict";
  const CFG = window.AR_CONFIG || {}, DB = window.AR_DB || { actif: false }, MDP = window.AR_MDP, TXT = window.AR_T || {};
  const LANG = window.AR_LANG || "fr", DEVISE = CFG.devise || "USD";
  const LOCALE = { fr: "fr-FR", en: "en-GB", zh: "zh-CN" }[LANG];
  const $ = id => document.getElementById(id), t = k => TXT[k] || k;
  const prix = n => new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 }).format(n) + " " + DEVISE;
  const ECRANS = ["acc-login", "acc-signup", "acc-home"];
  const ecran = nom => ECRANS.forEach(e => { $(e).hidden = e !== nom; });
  const dire = (id, msg, ok) => { const e = $(id); e.textContent = msg || ""; e.style.color = ok ? "#17924b" : ""; };
  const vide = v => (v == null || String(v).trim() === "") ? null : String(v).trim();

  // Provinces et villes (ou communes) proposées par le site
  let ZONES = [], PROVINCES = [];
  const option = (v, txt) => { const o = document.createElement("option"); o.value = v; o.textContent = txt; return o; };
  function zonesForm(form, provinceId, zoneId) {
    const p = form.province_id, z = form.zone_id;
    p.replaceChildren(option("", t("chooseProvince")), ...PROVINCES.map(x => option(x.id, x.nom)));
    p.value = PROVINCES.some(x => x.id === provinceId) ? provinceId : "";
    const villes = ZONES.filter(x => x.parent_id === p.value);
    z.replaceChildren(option("", t("chooseZone")), ...villes.map(x => option(x.id, x.nom)));
    z.value = villes.some(x => x.id === zoneId) ? zoneId : ""; z.disabled = !p.value;
  }
  const chargerZones = async () => {
    try {
      const tout = await DB.lister("zones_livraison", "select=id,nom,parent_id&actif=is.true&order=ordre.asc,nom.asc"), parents = tout.filter(x => !x.parent_id);
      ZONES = tout.filter(x => x.parent_id && parents.some(p => p.id === x.parent_id)); PROVINCES = parents.filter(p => ZONES.some(x => x.parent_id === p.id));
    } catch (e) {}
    ["signup-form", "profile-form"].forEach(id => zonesForm($(id), "", ""));
  };
  ["signup-form", "profile-form"].forEach(id => $(id).province_id.addEventListener("change", e => zonesForm($(id), e.target.value, "")));

  MDP.yeux(document, [t("showPw"), t("hidePw")]);
  document.querySelectorAll(".regles").forEach(l => MDP.regles(l, l.closest("form").querySelector("[data-regles]")));
  document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => ecran(b.dataset.go)));

  // Champs « entreprise » affichés seulement pour une personne morale
  function typeCompte(form) {
    const morale = (form.querySelector("[name=type]:checked") || {}).value === "morale";
    form.querySelectorAll("[data-morale]").forEach(el => { el.hidden = !morale; });
    const s = form.querySelector("[name=societe]"); if (s) s.required = morale;
  }
  ["signup-form", "profile-form"].forEach(id => { $(id).addEventListener("change", e => { if (e.target.name === "type") typeCompte($(id)); }); typeCompte($(id)); });

  const profilDe = d => ({ type: d.get("type") === "morale" ? "morale" : "physique", nom: d.get("nom").trim(), societe: vide(d.get("societe")), rccm: vide(d.get("rccm")), id_nat: vide(d.get("id_nat")),
    numero_impot: vide(d.get("numero_impot")), telephone: d.get("telephone").trim(), adresse: vide(d.get("adresse")),
    province_id: vide(d.get("province_id")), zone_id: vide(d.get("zone_id")), ville: (ZONES.find(x => x.id === d.get("zone_id")) || {}).nom || null });

  async function accueil() {
    if (!DB.connecte) { ecran("acc-login"); return; }
    const u = DB.utilisateur;
    let c = null;
    try { c = (await DB.lister("clients", "select=*&id=eq." + u.id))[0] || null; } catch (e) { if (!DB.connecte) { ecran("acc-login"); return; } }
    // Première connexion après confirmation de l'e-mail : la fiche est créée à partir de l'inscription
    if (!c && u.user_metadata && u.user_metadata.profil) {
      try { await DB.ajouter("clients", Object.assign({ id: u.id }, u.user_metadata.profil)); c = (await DB.lister("clients", "select=*&id=eq." + u.id))[0] || null; } catch (e) {}
    }
    ecran("acc-home");
    $("acc-mail").textContent = DB.email;
    // Administrateur : accès direct au tableau de bord
    DB.estAdmin().then(ok => {
      if (!ok || $("acc-admin")) return;
      const p = document.createElement("p"); p.className = "notice"; p.id = "acc-admin";
      const a = document.createElement("a"); a.href = (window.AR_ROOT || "") + "admin.html"; a.textContent = t("adminOpen"); a.style.fontWeight = "600";
      p.append(t("adminArea") + " ", a); $("acc-home").prepend(p);
    }).catch(() => {});
    const f = $("profile-form");
    if (c) {
      f.querySelector("[name=type][value=" + c.type + "]").checked = true;
      ["nom", "societe", "rccm", "id_nat", "numero_impot", "telephone", "adresse"].forEach(k => { f[k].value = c[k] || ""; });
      zonesForm(f, c.province_id || (ZONES.find(x => x.id === c.zone_id) || {}).parent_id || "", c.zone_id || "");
      $("acc-suspended").hidden = c.statut !== "suspendu";
    }
    typeCompte(f);
    // Commandes du client
    const zone = $("acc-orders");
    try {
      const l = await DB.lister("commandes", "select=numero,created_at,total,avec_devis,statut,paiement_statut,mode,lignes&client_id=eq." + u.id + "&order=created_at.desc&limit=50");
      if (!l.length) { zone.replaceChildren(Object.assign(document.createElement("p"), { className: "form-note", textContent: t("noOrders") })); return; }
      zone.replaceChildren(...l.map(o => {
        const a = document.createElement("article"); a.className = "ord";
        const h = document.createElement("div"); h.className = "ord-top";
        const n = document.createElement("b"); n.textContent = "AR-" + String(o.numero).padStart(5, "0");
        const dt = document.createElement("span"); dt.textContent = new Date(o.created_at).toLocaleDateString(LOCALE, { dateStyle: "medium" });
        const tot = document.createElement("b"); tot.textContent = prix(Number(o.total)) + (o.avec_devis ? t("plusQuote") : "");
        h.append(n, dt, tot);
        const li = document.createElement("p"); li.textContent = (o.lignes || []).map(x => x.quantite + " × " + x.nom).join(" · ");
        const st = document.createElement("p"); st.className = "ord-st";
        st.textContent = t("st_" + o.statut) + " · " + t("pay_" + o.paiement_statut) + " · " + t(o.mode === "retrait" ? "modePickup" : "modeDelivery");
        a.append(h, li, st); return a;
      }));
    } catch (e) { zone.textContent = ""; }
  }

  $("login-form").addEventListener("submit", async e => {
    e.preventDefault();
    const d = new FormData(e.target);
    dire("login-msg", t("sending"));
    try {
      await DB.connexion(d.get("email"), d.get("password")); e.target.reset(); dire("login-msg");
      let admin = false; try { admin = await DB.estAdmin(); } catch (x) {}
      if (admin) { location.href = (window.AR_ROOT || "") + "admin.html"; return; }
      await accueil();
    }
    catch (x) { dire("login-msg", /confirm/i.test(x.message) ? t("confirmFirst") : t("badLogin")); }
  });

  $("signup-form").addEventListener("submit", async e => {
    e.preventDefault();
    const d = new FormData(e.target);
    if (!MDP.valide(d.get("password"))) return dire("signup-msg", t("pwRules"));
    if (d.get("password") !== d.get("confirm")) return dire("signup-msg", t("pwDiffer"));
    dire("signup-msg", t("sending"));
    const profil = profilDe(d);
    try {
      const ouvert = await DB.inscription(d.get("email"), d.get("password"), { mdp_defini: true, profil });
      e.target.reset(); typeCompte(e.target); dire("signup-msg");
      if (ouvert) { try { await DB.ajouter("clients", Object.assign({ id: DB.utilisateur.id }, profil)); } catch (x) {} await accueil(); }
      else { ecran("acc-login"); dire("login-msg", t("checkMail"), true); }
    } catch (x) { dire("signup-msg", t("signupFailed") + " " + x.message); }
  });

  $("profile-form").addEventListener("submit", async e => {
    e.preventDefault();
    dire("profile-msg", t("sending"));
    try { await DB.enregistrer("clients", [Object.assign({ id: DB.utilisateur.id }, profilDe(new FormData(e.target)))]); dire("profile-msg", t("saved"), true); }
    catch (x) { dire("profile-msg", t("sendError")); }
  });

  $("pw-form").addEventListener("submit", async e => {
    e.preventDefault();
    const d = new FormData(e.target);
    if (!MDP.valide(d.get("password"))) return dire("pw-msg", t("pwRules"));
    if (d.get("password") !== d.get("confirm")) return dire("pw-msg", t("pwDiffer"));
    try { await DB.changerMotDePasse(d.get("password"), { mdp_defini: true }); e.target.reset(); dire("pw-msg", t("saved"), true); }
    catch (x) { dire("pw-msg", t("sendError")); }
  });

  $("acc-logout").addEventListener("click", () => { DB.deconnexion(); accueil(); });

  if (!DB.actif) { ecran("acc-login"); dire("login-msg", t("notSetUp")); } else chargerZones().then(accueil);
})();
