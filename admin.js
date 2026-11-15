// Espace d'administration : commandes, devis, produits, équipe.
(function () {
  "use strict";
  const DB = window.AR_DB, CFG = window.AR_CONFIG || {}, DEVISE = CFG.devise || "USD";
  const $ = id => document.getElementById(id);

  // Petit constructeur d'éléments : h("div", {class:"x", onclick:fn}, enfant, "texte")
  function h(tag, attrs, ...enfants) {
    const e = document.createElement(tag);
    for (const k in (attrs || {})) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "class") e.className = v;
      else if (k === "value") e.value = v;
      else if (k === "checked" || k === "selected" || k === "disabled") e[k] = !!v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    enfants.flat().forEach(c => { if (c != null && c !== false) e.append(c); });
    return e;
  }
  const prix = n => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(n) + " " + DEVISE;
  const date = s => new Date(s).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });
  const erreur = e => { $("p-err").textContent = e ? "Erreur : " + (e.message || e) : ""; };
  const LANGUES = { fr: "français", en: "anglais", zh: "chinois" };

  // ───────── Mots de passe : règles et bouton « œil » ─────────
  const REGLES = [
    ["8 caractères au minimum", p => p.length >= 8],
    ["au moins une majuscule", p => /[A-Z\u00C0-\u00DE]/.test(p)],
    ["au moins un caractère spécial (ex. ! @ # ?)", p => /[^A-Za-z0-9\u00C0-\u017F\s]/.test(p)]
  ];
  const motDePasseValide = p => REGLES.every(r => r[1](p));
  document.querySelectorAll("[data-regles-pour]").forEach(liste => {
    const form = $(liste.dataset.reglesPour), champ = form.querySelector("[data-regles]");
    const items = REGLES.map(r => h("li", null, r[0])); liste.append(...items);
    champ.addEventListener("input", () => REGLES.forEach((r, k) => items[k].classList.toggle("ok", r[1](champ.value))));
    form.addEventListener("reset", () => items.forEach(li => li.classList.remove("ok")));
  });
  const OEIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const OEIL_BARRE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.600 5.200A10 10 0 0 1 12 5c6.400 0 10 7 10 7a17 17 0 0 1-3.300 4.200M6.300 6.300A17 17 0 0 0 2 12s3.600 7 10 7a10 10 0 0 0 4.200-.9M9.900 9.900a3 3 0 0 0 4.200 4.200"/></svg>';
  document.querySelectorAll(".pw").forEach(boite => {
    const champ = boite.querySelector("input");
    const b = h("button", { class: "eye", type: "button", "aria-label": "Afficher le mot de passe", "aria-pressed": "false" });
    b.innerHTML = OEIL;
    b.addEventListener("click", () => {
      const visible = champ.type === "password";
      champ.type = visible ? "text" : "password";
      b.innerHTML = visible ? OEIL_BARRE : OEIL;
      b.setAttribute("aria-pressed", visible); b.setAttribute("aria-label", visible ? "Masquer le mot de passe" : "Afficher le mot de passe");
    });
    boite.append(b);
  });
  const masquerTout = () => document.querySelectorAll(".pw input").forEach(c => { if (c.type === "text") c.parentNode.querySelector(".eye").click(); });

  // ───────── Connexion, inscription, premier mot de passe ─────────
  const ECRANS = ["login", "signup", "change", "pending", "app"];
  function ecran(nom) {
    ECRANS.forEach(e => { $(e).hidden = e !== nom; });
    $("who").hidden = nom !== "app";
    masquerTout();
  }
  document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => ecran(b.dataset.go)));

  async function ouvrir() {
    if (!DB.connecte) { ecran("login"); return "login"; }
    const u = DB.utilisateur || {};
    // Mot de passe temporaire (compte créé par un administrateur) : il faut le remplacer avant tout
    if (!(u.user_metadata && u.user_metadata.mdp_defini)) {
      $("change-title").textContent = "Choisissez votre mot de passe";
      $("change-lead").textContent = "Votre mot de passe actuel est temporaire. Remplacez-le pour continuer.";
      $("change-cancel").hidden = true; ecran("change"); return "change";
    }
    let ok = false;
    try { ok = await DB.estAdmin(); } catch (e) { if (!DB.connecte) { ecran("login"); return "login"; } }
    if (!ok) { $("pending-mail").textContent = DB.email; ecran("pending"); return "pending"; }
    ecran("app"); $("who-mail").textContent = DB.email;
    montrer(onglet); compteurs();
    return "app";
  }
  $("login").addEventListener("submit", async e => {
    e.preventDefault();
    const d = new FormData(e.target), err = $("login-err");
    err.textContent = "Connexion…";
    try { await DB.connexion(d.get("email"), d.get("password")); err.textContent = ""; e.target.reset(); await ouvrir(); }
    catch (x) { err.textContent = /confirm/i.test(x.message) ? "Confirmez d'abord votre adresse avec le lien reçu par e-mail." : "Connexion refusée : e-mail ou mot de passe incorrect."; }
  });
  function verifier(d, err) {
    if (!motDePasseValide(d.get("password"))) { err.textContent = "Le mot de passe ne respecte pas les règles ci-dessus."; return false; }
    if (d.get("password") !== d.get("confirm")) { err.textContent = "Les deux mots de passe ne sont pas identiques."; return false; }
    return true;
  }
  $("signup").addEventListener("submit", async e => {
    e.preventDefault();
    const d = new FormData(e.target), err = $("signup-err");
    if (!verifier(d, err)) return;
    err.textContent = "Création du compte…";
    try {
      const ouvert = await DB.inscription(d.get("email"), d.get("password"), { mdp_defini: true });
      e.target.reset(); err.textContent = "";
      if (ouvert) await ouvrir();
      else { ecran("login"); $("login-err").textContent = "Compte créé. Confirmez votre adresse avec le lien reçu par e-mail, puis connectez-vous."; }
    } catch (x) { err.textContent = "Création impossible : " + x.message; }
  });
  $("change").addEventListener("submit", async e => {
    e.preventDefault();
    const d = new FormData(e.target), err = $("change-err");
    if (!verifier(d, err)) return;
    err.textContent = "Enregistrement…";
    try { await DB.changerMotDePasse(d.get("password"), { mdp_defini: true }); e.target.reset(); err.textContent = ""; await ouvrir(); }
    catch (x) { err.textContent = "Changement impossible : " + x.message; }
  });
  $("change-open").addEventListener("click", () => {
    $("change-title").textContent = "Changer mon mot de passe";
    $("change-lead").textContent = "Choisissez un nouveau mot de passe pour " + DB.email + ".";
    $("change-cancel").hidden = false; ecran("change");
  });
  $("change-back").addEventListener("click", () => { $("change").reset(); $("change-err").textContent = ""; ouvrir(); });
  const sortir = () => { DB.deconnexion(); ouvrir(); };
  $("logout").addEventListener("click", sortir);
  $("pending-out").addEventListener("click", sortir);

  // ───────── Onglets ─────────
  let onglet = "tableau";
  $("tabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) montrer(b.dataset.tab); });
  function montrer(nom) {
    onglet = nom; erreur();
    document.querySelectorAll("#tabs [data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === nom));
    $("p-acts").replaceChildren(); $("p-body").replaceChildren(h("p", { class: "vide" }, "Chargement…"));
    ({ tableau: vueTableau, boite: vueBoite, commandes: vueCommandes, devis: vueDevis, clients: vueClients, produits: vueProduits, equipe: vueEquipe, reglages: vueReglages, admins: vueAdmins,
      menu: vueMenu, contacts: () => vueContacts(null), "c-client": () => vueContacts("client"), "c-fournisseur": () => vueContacts("fournisseur"), "c-personnel": () => vueContacts("personnel"), "c-prospect": () => vueContacts("prospect") })[nom]().catch(erreur);
  }
  async function compteurs() {
    const badge = (id, n) => { $(id).hidden = !n; $(id).textContent = n; };
    try { badge("b-boite", (await DB.lister("messages", "select=id&lu=is.false")).length); } catch (e) {}
    for (const t of ["commandes", "devis"]) {
      try { badge("b-" + t, (await DB.lister(t, "select=id&statut=eq.nouvelle")).length); } catch (e) {}
    }
  }
  // Liste déroulante qui enregistre aussitôt un champ (statut, paiement…)
  function choix(table, ligne, champ, valeurs, libelle) {
    return h("select", { "aria-label": libelle, onchange: async e => {
      try {
        await DB.modifier(table, "id=eq." + ligne.id, { [champ]: e.target.value }); ligne[champ] = e.target.value;
        if (champ === "statut") e.target.closest(".rec").classList.toggle("new", ligne.statut === "nouvelle");
        compteurs(); erreur();
      } catch (x) { erreur(x); e.target.value = ligne[champ]; }
    } }, valeurs.map(v => h("option", { value: v, selected: v === ligne[champ] }, v)));
  }
  const dl = paires => h("dl", null, paires.filter(p => p[1]).flatMap(p => [h("dt", null, p[0]), h("dd", null, p[1])]));
  const tel = t => h("a", { href: "tel:" + String(t).replace(/[^+\d]/g, "") }, t);
  const numero = c => "AR-" + String(c.numero || 0).padStart(5, "0");
  const METHODES = { reception: "à la réception", mobile_money: "mobile money", carte: "carte bancaire" };
  const supprimer = (table, id, question, apres) => h("button", { class: "abtn small danger", onclick: async () => {
    if (!confirm(question)) return;
    try { await DB.supprimer(table, "id=eq." + id); try { await DB.supprimer("messages", "ref_id=eq." + id); } catch (x) {} montrer(apres); compteurs(); } catch (x) { erreur(x); }
  } }, "Supprimer");

  // ───────── Tableau de bord ─────────
  async function vueTableau() {
    $("p-title").textContent = "Tableau de bord";
    const nb = async (t, f) => (await DB.lister(t, "select=id" + (f ? "&" + f : ""))).length;
    const [nouv, apayer, dev, cli, prod, nonlus] = await Promise.all([
      nb("commandes", "statut=eq.nouvelle"), nb("commandes", "paiement_statut=eq.en%20attente&statut=neq.annul%C3%A9e"),
      nb("devis", "statut=eq.nouvelle"), nb("clients"), nb("produits"), DB.lister("messages", "select=*&order=created_at.desc&limit=6")]);
    const carte = (n, libelle, vers) => h("button", { class: "stat", type: "button", onclick: () => montrer(vers) }, h("b", null, String(n)), h("span", null, libelle));
    $("p-body").replaceChildren(
      h("div", { class: "stats" }, carte(nouv, "Nouvelles commandes", "commandes"), carte(apayer, "Paiements en attente", "commandes"), carte(dev, "Nouveaux devis", "devis"), carte(cli, "Comptes clients", "clients"), carte(prod, "Produits en ligne", "produits")),
      h("h3", { class: "sub-title" }, "Derniers messages reçus"),
      nonlus.length ? h("div", { class: "msgs" }, nonlus.map(ligneMessage)) : h("p", { class: "vide" }, "Aucun message pour le moment."));
  }

  // ───────── Boîte de réception ─────────
  const TYPES = { commande: ["Commande", "commandes"], devis: ["Devis", "devis"], client: ["Client", "clients"] };
  function ligneMessage(m) {
    const lire = async () => { if (!m.lu) { try { await DB.modifier("messages", "id=eq." + m.id, { lu: true }); } catch (x) {} } };
    return h("div", { class: "msg-row" + (m.lu ? "" : " unread") },
      h("div", { class: "t" }, h("span", { class: "tag " + m.type }, TYPES[m.type][0]), m.titre),
      h("div", { class: "a" }, (m.apercu || "") + " · " + date(m.created_at)),
      h("div", { class: "acts" },
        h("button", { class: "abtn small main", onclick: async () => { await lire(); montrer(TYPES[m.type][1]); compteurs(); } }, "Ouvrir"),
        m.lu ? null : h("button", { class: "abtn small", onclick: async () => { await lire(); montrer(onglet); compteurs(); } }, "Marquer comme lu"),
        h("button", { class: "abtn small danger", onclick: async () => { try { await DB.supprimer("messages", "id=eq." + m.id); montrer(onglet); compteurs(); } catch (x) { erreur(x); } } }, "Retirer")));
  }
  async function vueBoite() {
    $("p-title").textContent = "Boîte de réception";
    const l = await DB.lister("messages", "select=*&order=created_at.desc&limit=200");
    if (l.some(m => !m.lu)) $("p-acts").replaceChildren(h("button", { class: "abtn", onclick: async () => { try { await DB.modifier("messages", "lu=is.false", { lu: true }); montrer("boite"); compteurs(); } catch (x) { erreur(x); } } }, "Tout marquer comme lu"));
    $("p-body").replaceChildren(l.length ? h("div", { class: "msgs" }, l.map(ligneMessage))
      : h("p", { class: "vide" }, "La boîte de réception est vide. Chaque commande, demande de devis et nouveau compte client y arrive automatiquement."));
  }

  // ───────── Commandes ─────────
  async function vueCommandes() {
    $("p-title").textContent = "Commandes de la boutique";
    const l = await DB.lister("commandes", "select=*&order=created_at.desc&limit=200");
    if (!l.length) return $("p-body").replaceChildren(h("p", { class: "vide" }, "Aucune commande pour le moment."));
    $("p-body").replaceChildren(h("div", { class: "cards" }, l.map(c =>
      h("article", { class: "rec" + (c.statut === "nouvelle" ? " new" : "") },
        h("div", { class: "rec-top" },
          h("div", null, h("span", { class: "tag" }, numero(c)), h("b", null, c.client_nom), " ", h("span", { class: "date" }, "· " + date(c.created_at))),
          h("div", { class: "sels" },
            h("label", null, "Commande", choix("commandes", c, "statut", ["nouvelle", "confirmée", "livrée", "annulée"], "Statut de la commande")),
            h("label", null, "Paiement", choix("commandes", c, "paiement_statut", ["en attente", "payé", "remboursé", "échoué"], "Statut du paiement")))),
        h("ul", null, (c.lignes || []).map(x => h("li", null, x.quantite + " × " + x.nom + " — " + (x.prix == null ? "sur devis" : prix(x.prix * x.quantite))))),
        h("p", { class: "amounts" }, "Sous-total " + prix(c.sous_total || c.total) + (Number(c.frais_livraison) ? " · Livraison " + prix(c.frais_livraison) : "") + (Number(c.tva) ? " · TVA " + Number(c.tva_pourcent) + " % : " + prix(c.tva) : "") + " · Total ",
          h("b", null, prix(c.total) + (c.avec_devis ? " + devis" : "")), c.prix_verifies === false ? h("span", { class: "tag warn", style: "margin-left:10px" }, "prix à vérifier") : null),
        dl([["Réception", c.mode === "retrait" ? "Retrait au siège" : "Livraison" + (c.zone ? " — zone " + c.zone : "")], ["Adresse", c.adresse],
          ["Paiement", METHODES[c.paiement_methode] + (c.paiement_operateur ? " · " + c.paiement_operateur : "") + (c.paiement_numero ? " · " + c.paiement_numero : "")],
          ["Référence", c.paiement_reference], ["Téléphone", tel(c.client_tel)], ["E-mail", c.client_email],
          ["Compte client", c.client_id ? "Oui" : "Commande sans compte"], ["Remarques", c.notes], ["Langue", LANGUES[c.langue]]]),
        h("div", { class: "foot" }, supprimer("commandes", c.id, "Supprimer définitivement la commande " + numero(c) + " ?", "commandes"))))));
  }

  // ───────── Devis ─────────
  async function vueDevis() {
    $("p-title").textContent = "Demandes de devis";
    const l = await DB.lister("devis", "select=*&order=created_at.desc&limit=200");
    if (!l.length) return $("p-body").replaceChildren(h("p", { class: "vide" }, "Aucune demande de devis pour le moment."));
    $("p-body").replaceChildren(h("div", { class: "cards" }, l.map(d =>
      h("article", { class: "rec" + (d.statut === "nouvelle" ? " new" : "") },
        h("div", { class: "rec-top" }, h("div", null, h("b", null, d.nom), " ", h("span", { class: "date" }, "· " + date(d.created_at))),
          choix("devis", d, "statut", ["nouvelle", "traitée", "archivée"], "Statut")),
        dl([["Service", d.service], ["Besoin", d.message], ["Société", d.societe], ["Téléphone", tel(d.tel)], ["Langue", LANGUES[d.langue]]]),
        h("div", { class: "foot" }, supprimer("devis", d.id, "Supprimer définitivement la demande de " + d.nom + " ?", "devis"))))));
  }

  // ───────── Clients ─────────
  async function vueClients() {
    $("p-title").textContent = "Comptes clients";
    const l = await DB.lister("clients", "select=*&order=created_at.desc&limit=500");
    if (!l.length) return $("p-body").replaceChildren(h("p", { class: "vide" }, "Aucun compte client pour le moment. Les clients s'inscrivent depuis la page « Mon compte » du site."));
    $("p-body").replaceChildren(h("div", { class: "tbl-wrap" }, h("table", null,
      h("thead", null, h("tr", null, ["Client", "Type", "Téléphone", "E-mail", "Ville", "Inscrit le", "Statut", ""].map(t => h("th", null, t)))),
      h("tbody", null, l.map(c => h("tr", { class: c.statut === "suspendu" ? "off" : "" },
        h("td", null, h("b", null, c.type === "morale" && c.societe ? c.societe : c.nom), c.type === "morale" && c.societe ? h("div", { style: "font-size:13.5px;color:var(--muted)" }, c.nom) : null),
        h("td", null, c.type === "morale" ? "Entreprise" : "Particulier"), h("td", null, tel(c.telephone)), h("td", null, c.email || "—"), h("td", null, c.ville || "—"),
        h("td", { class: "num" }, new Date(c.created_at).toLocaleDateString("fr-FR")),
        h("td", null, h("span", { class: "tag " + (c.statut === "actif" ? "ok" : "warn") }, c.statut)),
        h("td", { class: "acts" },
          h("button", { class: "abtn small", onclick: () => ficheClient(c) }, "Voir"), " ",
          h("button", { class: "abtn small" + (c.statut === "actif" ? " danger" : ""), onclick: async () => {
            try { await DB.modifier("clients", "id=eq." + c.id, { statut: c.statut === "actif" ? "suspendu" : "actif" }); montrer("clients"); } catch (x) { erreur(x); } } }, c.statut === "actif" ? "Suspendre" : "Réactiver"))))))));
  }
  async function ficheClient(c) {
    let cmd = [];
    try { cmd = await DB.lister("commandes", "select=numero,created_at,total,statut,paiement_statut&client_id=eq." + c.id + "&order=created_at.desc"); } catch (x) {}
    const f = $("dlg-form");
    f.replaceChildren(h("h3", null, c.type === "morale" && c.societe ? c.societe : c.nom),
      h("div", { class: "rec", style: "border:0;padding:0" }, dl([["Type", c.type === "morale" ? "Entreprise (personne morale)" : "Particulier (personne physique)"], ["Contact", c.nom], ["Raison sociale", c.societe],
        ["RCCM", c.rccm], ["Id. Nat.", c.id_nat], ["N° Impôt", c.numero_impot], ["Téléphone", tel(c.telephone)], ["E-mail", c.email], ["Adresse", c.adresse], ["Ville", c.ville],
        ["Inscrit le", date(c.created_at)], ["Statut", c.statut]]),
        h("p", { style: "font-weight:600;color:var(--navy);margin-top:6px" }, cmd.length + " commande(s)"),
        h("ul", null, cmd.map(o => h("li", null, numero(o) + " · " + date(o.created_at) + " · " + prix(o.total) + " · " + o.statut + " · paiement " + o.paiement_statut)))),
      h("div", { class: "foot" }, h("button", { class: "abtn main", type: "button", onclick: () => $("dlg").close() }, "Fermer")));
    f.onsubmit = e => e.preventDefault();
    $("dlg").showModal();
  }

  // ───────── Réglages : TVA, livraison, paiements ─────────
  async function vueReglages() {
    $("p-title").textContent = "Paiement et livraison";
    const r = (await DB.lister("reglages", "select=*"))[0];
    const nombre = (nom, v, attrs) => { const e = h("input", Object.assign({ name: nom, type: "number", min: "0", step: "0.01" }, attrs || {})); e.value = v; return e; };
    const coche = (nom, v, libelle) => h("label", { class: "check" }, h("input", { type: "checkbox", name: nom, checked: v }), libelle);
    const adresse = h("textarea", { name: "adresse_retrait", style: "min-height:70px" }); adresse.value = r.adresse_retrait || "";
    const ops = (r.mobile_money || []).map(o => { const n = h("input", { placeholder: "Numéro du compte marchand", "aria-label": "Numéro " + o.operateur }); n.value = o.numero || "";
      const nom = h("input", { placeholder: "Nom du compte", "aria-label": "Nom du compte " + o.operateur }); nom.value = o.nom || "";
      const a = h("input", { type: "checkbox", checked: o.actif, style: "width:auto", "aria-label": o.operateur + " actif" });
      const pf = h("input", { placeholder: "Préfixes acceptés, ex. 81, 82, 83", "aria-label": "Préfixes " + o.operateur }); pf.value = o.prefixes || "";
      const lg = h("input", { placeholder: "Logo officiel : adresse de l'image (facultatif)", "aria-label": "Logo " + o.operateur }); lg.value = o.logo || "";
      return { o, n, nom, a, pf, lg, ligne: h("div", { class: "mm" }, h("b", null, o.operateur), n, nom, h("label", { class: "check" }, a, "Actif"), h("span", null, "Préfixes +243"), pf, lg) }; });
    const ok = h("span", { class: "okmsg", role: "status" });
    // Zones = provinces ; sous-zones = villes et communes, qui portent les frais de livraison
    const toutes = await DB.lister("zones_livraison", "select=*&order=ordre.asc,nom.asc");
    const provinces = toutes.filter(z => !z.parent_id);
    const formZone = (z, parent) => { const n = !z, sous = !!(parent || (z && z.parent_id));
      z = z || { actif: true, ordre: ((sous ? toutes.filter(x => x.parent_id === parent.id) : provinces).length + 1) * 10, frais: 0 };
      fenetre(n ? (sous ? "Nouvelle ville ou commune — " + parent.nom : "Nouvelle province") : "Modifier « " + z.nom + " »", [
        champ("nom", sous ? "Nom de la ville ou de la commune" : "Nom de la province", z.nom, { requis: true }),
        h("div", { class: "two" },
          sous ? champ("frais", "Frais de livraison (" + DEVISE + ")", z.frais, { type: "number", requis: true, attrs: { min: "0", step: "0.01" } }) : null,
          champ("ordre", "Ordre d'affichage", z.ordre, { type: "number" })),
        h("label", { class: "check" }, h("input", { type: "checkbox", name: "actif", checked: z.actif }), sous ? "Proposée aux clients" : "Province proposée aux clients")
      ], d => { const fiche = { nom: d.get("nom").trim(), ordre: Number(d.get("ordre")) || 0, actif: d.get("actif") === "on" };
        if (sous) fiche.frais = Number(d.get("frais")) || 0;
        if (n && sous) fiche.parent_id = parent.id;
        return n ? DB.ajouter("zones_livraison", fiche) : DB.modifier("zones_livraison", "id=eq." + z.id, fiche); }); };
    const retirer = (z, question) => h("button", { class: "abtn small danger", type: "button", onclick: async e => { e.preventDefault(); if (confirm(question)) { try { await DB.supprimer("zones_livraison", "id=eq." + z.id); montrer("reglages"); } catch (x) { erreur(x); } } } }, "Supprimer");
    const blocZones = h("div", { class: "set" },
      h("div", { class: "set-head" }, h("h3", null, "Zones de livraison"), h("button", { class: "abtn main small", type: "button", onclick: () => formZone(null, null) }, "+ Ajouter une province")),
      h("p", { class: "form-note" }, "Une zone est une province ; ses sous-zones sont ses villes et communes. Les frais se fixent pour chaque ville ou commune. Le client choisit sa province, puis sa ville ou commune. Une province sans ville n'est pas proposée."),
      provinces.map(pv => { const sz = toutes.filter(x => x.parent_id === pv.id);
        return h("details", { class: "prov" + (pv.actif ? "" : " off"), open: sz.length > 0 && provinces.filter(p => toutes.some(x => x.parent_id === p.id)).length <= 3 },
          h("summary", null, pv.nom, h("span", { class: "n" }, sz.length ? sz.length + " ville(s) ou commune(s)" : "aucune ville — non proposée"),
            h("span", { class: "acts" },
              h("button", { class: "abtn small main", type: "button", onclick: e => { e.preventDefault(); formZone(null, pv); } }, "+ Ville ou commune"),
              h("button", { class: "abtn small", type: "button", onclick: e => { e.preventDefault(); formZone(pv, null); } }, "Modifier"),
              retirer(pv, "Supprimer la province « " + pv.nom + " » et toutes ses villes et communes ?"))),
          h("div", { class: "in" }, sz.length ? h("table", null,
            h("thead", null, h("tr", null, ["Ville ou commune", "Frais de livraison", "Proposée", ""].map(t => h("th", null, t)))),
            h("tbody", null, sz.map(z => h("tr", { class: z.actif ? "" : "off" }, h("td", null, h("b", null, z.nom)), h("td", { class: "num" }, Number(z.frais) > 0 ? prix(z.frais) : "Gratuit"), h("td", null, z.actif ? "Oui" : "Non"),
              h("td", { class: "acts" }, h("button", { class: "abtn small", type: "button", onclick: () => formZone(z, null) }, "Modifier"), " ", retirer(z, "Supprimer « " + z.nom + " » ?"))))))
            : h("p", { class: "form-note", style: "padding-top:10px" }, "Ajoutez une ville ou une commune pour proposer cette province aux clients."))); }));
    const form = h("form", null,
      h("div", { class: "set" }, h("h3", null, "Taxe et frais de livraison"),
        h("div", { class: "two" },
          h("label", null, "Taxe (TVA) appliquée aux commandes, en % (0 par défaut)", nombre("tva_pourcent", r.tva_pourcent, { max: "100" })),
          h("label", null, "Frais de livraison unique (" + DEVISE + ")", nombre("frais_livraison", r.frais_livraison))),
        h("p", { class: "form-note" }, "La TVA s'applique au sous-total et aux frais de livraison. À 0 %, elle n'apparaît pas sur la commande. Le frais de livraison unique ne sert que si aucune ville ou commune n'est définie ci-dessous.")),
      blocZones,
      h("div", { class: "set" }, h("h3", null, "Coordonnées de l'entreprise"),
        h("div", { class: "two" }, champ("contact_telephone", "Téléphone affiché sur le site", r.contact_telephone, { type: "tel" }), champ("contact_whatsapp", "WhatsApp (chiffres, avec indicatif)", r.contact_whatsapp)),
        champ("contact_email", "E-mail affiché sur le site", r.contact_email, { type: "email" }),
        h("p", { class: "form-note" }, "Ces coordonnées s'affichent sur la page Contact. Laissées vides, celles du fichier config.js sont utilisées.")),
      h("div", { class: "set" }, h("h3", null, "Modes de réception"),
        coche("retrait_actif", r.retrait_actif, "Retrait au siège (gratuit)"), h("label", null, "Adresse de retrait affichée au client", adresse),
        coche("livraison_actif", r.livraison_actif, "Livraison à l'adresse du client")),
      h("div", { class: "set" }, h("h3", null, "Moyens de paiement proposés"),
        coche("paiement_reception", r.paiement_reception, "Paiement à la réception (espèces au retrait ou à la livraison)"),
        coche("paiement_mobile_money", r.paiement_mobile_money, "Mobile money"),
        ops.map(x => x.ligne),
        h("p", { class: "form-note" }, "Les préfixes servent à contrôler le numéro saisi par le client : un numéro qui ne commence pas par un préfixe de l'opérateur choisi est refusé."),
        coche("paiement_carte", r.paiement_carte, "Carte bancaire (Visa, Mastercard)"),
        h("p", { class: "pay-off" }, r.paiement_en_ligne_actif ? "Paiement en ligne activé."
          : "Paiement en ligne non connecté : le client peut choisir mobile money ou carte et saisir ses informations, mais la confirmation reste désactivée jusqu'à l'intégration d'un prestataire de paiement. Seul le paiement à la réception permet de commander.")),
      h("div", { class: "set-foot" }, h("button", { class: "abtn main", type: "submit" }, "Enregistrer les réglages"), ok));
    form.addEventListener("submit", async e => {
      e.preventDefault(); const d = new FormData(form); ok.textContent = "";
      try {
        await DB.modifier("reglages", "id=is.true", {
          tva_pourcent: Number(d.get("tva_pourcent")) || 0, frais_livraison: Number(d.get("frais_livraison")) || 0,
          retrait_actif: d.get("retrait_actif") === "on", livraison_actif: d.get("livraison_actif") === "on", adresse_retrait: d.get("adresse_retrait").trim(),
          contact_telephone: d.get("contact_telephone").trim(), contact_whatsapp: d.get("contact_whatsapp").trim(), contact_email: d.get("contact_email").trim(),
          paiement_reception: d.get("paiement_reception") === "on", paiement_mobile_money: d.get("paiement_mobile_money") === "on", paiement_carte: d.get("paiement_carte") === "on",
          mobile_money: ops.map(x => ({ operateur: x.o.operateur, numero: x.n.value.trim(), nom: x.nom.value.trim(), actif: x.a.checked, prefixes: x.pf.value.trim(), logo: x.lg.value.trim() }))
        });
        erreur(); ok.textContent = "Réglages enregistrés.";
      } catch (x) { erreur(x); }
    });
    $("p-body").replaceChildren(form);
  }

  // ───────── Formulaire en fenêtre ─────────
  function champ(nom, libelle, valeur, opt) {
    opt = opt || {};
    const el = opt.long ? h("textarea", { name: nom }) : h("input", Object.assign({ name: nom, type: opt.type || "text" }, opt.attrs || {}));
    el.value = valeur == null ? "" : valeur; if (opt.requis) el.required = true;
    return h("label", null, libelle, el);
  }
  function fenetre(titre, contenu, surValidation) {
    const f = $("dlg-form"), err = h("p", { class: "err", role: "alert" });
    f.replaceChildren(h("h3", null, titre), ...[].concat(contenu), err,
      h("div", { class: "foot" }, h("button", { class: "abtn", type: "button", onclick: () => $("dlg").close() }, "Annuler"), h("button", { class: "abtn main", type: "submit" }, "Enregistrer")));
    f.onsubmit = async e => {
      e.preventDefault();
      try { await surValidation(new FormData(f)); $("dlg").close(); montrer(onglet); }
      catch (x) { err.textContent = "Erreur : " + (x.message || x); }
    };
    $("dlg").showModal();
  }
  const vide = v => (v == null || String(v).trim() === "") ? null : String(v).trim();
  const slug = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

  // ───────── Produits ─────────
  async function vueProduits() {
    $("p-title").textContent = "Produits de la boutique";
    const l = await DB.lister("produits", "select=*&order=ordre.asc,nom.asc");
    const acts = [h("button", { class: "abtn main", onclick: () => formProduit(null, l) }, "+ Ajouter un produit")];
    if (!l.length && (window.AR_PRODUITS || []).length) acts.unshift(h("button", { class: "abtn", onclick: importerProduits }, "Importer les produits d'exemple"));
    $("p-acts").replaceChildren(...acts);
    if (!l.length) return $("p-body").replaceChildren(h("p", { class: "vide" }, "Le catalogue en ligne est vide : la boutique affiche pour l'instant les produits d'exemple du fichier produits.js."));
    $("p-body").replaceChildren(h("div", { class: "tbl-wrap" }, h("table", null,
      h("thead", null, h("tr", null, ["Produit", "Catégorie", "Prix", "Unité", "En ligne", ""].map(t => h("th", null, t)))),
      h("tbody", null, l.map(p => h("tr", { class: p.actif ? "" : "off" },
        h("td", null, h("b", null, p.nom)), h("td", null, p.cat),
        h("td", { class: "num" }, p.prix == null ? "sur demande" : prix(p.prix)), h("td", null, p.unite),
        h("td", null, p.actif ? "Oui" : "Non"),
        h("td", { class: "acts" }, h("button", { class: "abtn small", onclick: () => formProduit(p, l) }, "Modifier"), " ",
          h("button", { class: "abtn small danger", onclick: async () => { if (confirm("Supprimer définitivement « " + p.nom + " » ?")) { try { await DB.supprimer("produits", "id=eq." + encodeURIComponent(p.id)); montrer("produits"); } catch (x) { erreur(x); } } } }, "Supprimer"))))))));
  }
  function formProduit(p, tous) {
    const n = !p; p = p || { actif: true, ordre: (tous.length + 1) * 10, unite: "pièce" };
    const cats = [...new Set(tous.map(x => x.cat))];
    fenetre(n ? "Nouveau produit" : "Modifier le produit", [
      champ("nom", "Nom du produit", p.nom, { requis: true }),
      h("div", { class: "two" }, champ("cat", "Catégorie", p.cat, { requis: true, attrs: { list: "cats" } }), champ("unite", "Unité de vente (sac, barre, m², pièce…)", p.unite, { requis: true })),
      h("datalist", { id: "cats" }, cats.map(c => h("option", { value: c }))),
      h("div", { class: "two" }, champ("prix", "Prix en " + DEVISE + " (vide = prix sur demande)", p.prix, { type: "number", attrs: { min: "0", step: "0.01" } }), champ("ordre", "Ordre d'affichage", p.ordre, { type: "number" })),
      champ("description", "Description", p.description, { long: true }),
      champ("image", "Photo : adresse (https://…) ou chemin (assets/produits/…)", p.image),
      h("fieldset", null, h("legend", null, "Traductions (facultatif)"),
        h("div", { class: "two" }, champ("nom_en", "Nom en anglais", p.nom_en), champ("nom_zh", "Nom en chinois", p.nom_zh)),
        h("div", { class: "two" }, champ("desc_en", "Description en anglais", p.desc_en, { long: true }), champ("desc_zh", "Description en chinois", p.desc_zh, { long: true }))),
      h("label", { class: "check" }, h("input", { type: "checkbox", name: "actif", checked: p.actif }), "Visible dans la boutique")
    ], d => DB.enregistrer("produits", [{
      id: n ? (slug(d.get("nom")) || "produit") + "-" + Date.now().toString(36).slice(-4) : p.id,
      nom: d.get("nom").trim(), cat: d.get("cat").trim(), unite: d.get("unite").trim(),
      prix: vide(d.get("prix")) == null ? null : Number(d.get("prix")), ordre: Number(d.get("ordre")) || 0,
      description: d.get("description").trim(), image: vide(d.get("image")),
      nom_en: vide(d.get("nom_en")), nom_zh: vide(d.get("nom_zh")), desc_en: vide(d.get("desc_en")), desc_zh: vide(d.get("desc_zh")),
      actif: d.get("actif") === "on"
    }]));
  }
  async function importerProduits() {
    try {
      await DB.enregistrer("produits", window.AR_PRODUITS.map((p, i) => ({ id: p.id, nom: p.nom, cat: p.cat, prix: p.prix, unite: p.unite, description: p.desc || "", image: p.image || null,
        nom_en: p.nom_en || null, desc_en: p.desc_en || null, nom_zh: p.nom_zh || null, desc_zh: p.desc_zh || null, actif: true, ordre: (i + 1) * 10 })));
      montrer("produits");
    } catch (x) { erreur(x); }
  }

  // ───────── Équipe ─────────
  async function vueEquipe() {
    $("p-title").textContent = "Notre équipe";
    const l = await DB.lister("equipe", "select=*&order=ordre.asc");
    const acts = [h("button", { class: "abtn main", onclick: () => formMembre(null, l) }, "+ Ajouter une personne")];
    if (!l.length && (window.AR_EQUIPE || []).length) acts.unshift(h("button", { class: "abtn", onclick: importerEquipe }, "Importer les postes actuels du site"));
    $("p-acts").replaceChildren(...acts);
    if (!l.length) return $("p-body").replaceChildren(h("p", { class: "vide" }, "Aucune fiche en ligne : la page « Notre équipe » affiche pour l'instant les postes du fichier equipe.js."));
    $("p-body").replaceChildren(h("div", { class: "tbl-wrap" }, h("table", null,
      h("thead", null, h("tr", null, ["Nom", "Fonction", "Photo", ""].map(t => h("th", null, t)))),
      h("tbody", null, l.map(m => h("tr", null,
        h("td", null, m.nom ? h("b", null, m.nom) : h("i", { class: "off" }, "à compléter")), h("td", null, m.role_fr), h("td", null, m.photo ? "Oui" : "—"),
        h("td", { class: "acts" }, h("button", { class: "abtn small", onclick: () => formMembre(m, l) }, "Modifier"), " ",
          h("button", { class: "abtn small danger", onclick: async () => { if (confirm("Supprimer la fiche « " + (m.nom || m.role_fr) + " » ?")) { try { await DB.supprimer("equipe", "id=eq." + m.id); montrer("equipe"); } catch (x) { erreur(x); } } } }, "Supprimer"))))))));
  }
  function formMembre(m, tous) {
    const n = !m; m = m || { ordre: (tous.length + 1) * 10 };
    fenetre(n ? "Nouvelle personne" : "Modifier la fiche", [
      h("div", { class: "two" }, champ("nom", "Nom et prénom", m.nom), champ("ordre", "Ordre d'affichage", m.ordre, { type: "number" })),
      champ("role_fr", "Fonction (français)", m.role_fr, { requis: true }),
      h("div", { class: "two" }, champ("role_en", "Fonction (anglais)", m.role_en), champ("role_zh", "Fonction (chinois)", m.role_zh)),
      champ("photo", "Photo : adresse (https://…) ou chemin (assets/equipe/…)", m.photo)
    ], d => {
      const fiche = { nom: d.get("nom").trim(), ordre: Number(d.get("ordre")) || 0, role_fr: d.get("role_fr").trim(), role_en: vide(d.get("role_en")), role_zh: vide(d.get("role_zh")), photo: vide(d.get("photo")) };
      return n ? DB.ajouter("equipe", fiche) : DB.modifier("equipe", "id=eq." + m.id, fiche);
    });
  }
  async function importerEquipe() {
    try {
      await DB.ajouter("equipe", window.AR_EQUIPE.map((m, i) => ({ nom: m.nom || "", role_fr: m.role.fr, role_en: m.role.en || null, role_zh: m.role.zh || null, photo: m.photo || null, ordre: (i + 1) * 10 })));
      montrer("equipe");
    } catch (x) { erreur(x); }
  }

  // ───────── Administrateurs autorisés ─────────
  async function vueAdmins() {
    $("p-title").textContent = "Administrateurs autorisés";
    const l = await DB.lister("admin_emails", "select=email,super&order=super.desc,email.asc"), moi = (DB.email || "").toLowerCase();
    $("p-acts").replaceChildren(h("button", { class: "abtn main", onclick: () => fenetre("Autoriser une personne",
      [champ("email", "Adresse e-mail du compte", "", { type: "email", requis: true }),
       h("p", { class: "form-note" }, "La personne doit avoir créé son compte avec cette adresse (lien « Créer un compte » de la page de connexion).")],
      d => DB.ajouter("admin_emails", { email: d.get("email").trim().toLowerCase() })) }, "+ Autoriser une personne"));
    $("p-body").replaceChildren(h("div", { class: "tbl-wrap" }, h("table", null,
      h("thead", null, h("tr", null, ["Adresse e-mail", ""].map(t => h("th", null, t)))),
      h("tbody", null, l.map(a => h("tr", null, h("td", null, h("b", null, a.email), a.email.toLowerCase() === moi ? " (vous)" : "", a.super ? h("span", { class: "tag ok", style: "margin-left:10px" }, "super administrateur") : null),
        h("td", { class: "acts" }, a.email.toLowerCase() === moi || a.super ? null :
          h("button", { class: "abtn small danger", onclick: async () => { if (confirm("Retirer l'accès de " + a.email + " ?")) { try { await DB.supprimer("admin_emails", "email=eq." + encodeURIComponent(a.email)); montrer("admins"); } catch (x) { erreur(x); } } } }, "Retirer l'accès"))))))));
  }

  // ───────── Répertoire : clients, fournisseurs, personnel, prospects ─────────
  const CATS = { client: "Client", fournisseur: "Fournisseur", personnel: "Personnel", prospect: "Prospect" };
  const TITRES = { client: "Clients", fournisseur: "Fournisseurs", personnel: "Personnel", prospect: "Prospects" };
  const SOURCES = { commande: "commande", devis: "demande de devis", compte: "compte client", manuel: "saisie manuelle" };
  async function vueContacts(cat) {
    $("p-title").textContent = cat ? "Répertoire — " + TITRES[cat] : "Répertoire — tous les contacts";
    const l = await DB.lister("contacts", "select=*&order=nom.asc&limit=2000" + (cat ? "&categorie=eq." + cat : ""));
    const corps = h("div"), cherche = h("input", { type: "search", placeholder: "Rechercher un nom, une société, un téléphone…", "aria-label": "Rechercher dans le répertoire" });
    const visibles = () => { const q = cherche.value.trim().toLowerCase(); return q ? l.filter(c => [c.nom, c.societe, c.telephone, c.email, c.ville, c.fonction].join(" ").toLowerCase().includes(q)) : l; };
    function tableau() {
      const v = visibles();
      corps.replaceChildren(v.length ? h("div", { class: "tbl-wrap" }, h("table", null,
        h("thead", null, h("tr", null, ["Nom", cat ? null : "Catégorie", "Type", "Téléphone", "E-mail", "Ville", "Origine", ""].filter(Boolean).map(t => h("th", null, t)))),
        h("tbody", null, v.map(c => h("tr", { class: c.statut === "archivé" ? "off" : "" },
          h("td", null, h("b", null, c.type === "morale" && c.societe ? c.societe : c.nom), (c.type === "morale" && c.societe) || c.fonction ? h("div", { style: "font-size:13.5px;color:var(--muted)" }, [c.type === "morale" && c.societe ? c.nom : null, c.fonction].filter(Boolean).join(" · ")) : null),
          cat ? null : h("td", null, h("span", { class: "tag " + (c.categorie === "client" ? "" : c.categorie === "fournisseur" ? "devis" : c.categorie === "personnel" ? "ok" : "client") }, CATS[c.categorie])),
          h("td", null, c.type === "morale" ? "Entreprise" : "Particulier"), h("td", null, c.telephone ? tel(c.telephone) : "—"), h("td", null, c.email || "—"), h("td", null, c.ville || "—"), h("td", null, SOURCES[c.source]),
          h("td", { class: "acts" }, h("button", { class: "abtn small", onclick: () => formContact(c, cat) }, "Ouvrir"), " ",
            h("button", { class: "abtn small danger", onclick: async () => { if (confirm("Supprimer définitivement la fiche de " + c.nom + " ?")) { try { await DB.supprimer("contacts", "id=eq." + c.id); montrer(onglet); } catch (x) { erreur(x); } } } }, "Supprimer")))))))
        : h("p", { class: "vide" }, l.length ? "Aucune fiche ne correspond à la recherche." : cat === "client" || !cat ? "Aucune fiche. Chaque personne qui passe une commande, demande un devis ou crée un compte est ajoutée ici automatiquement."
          : "Aucune fiche. Ajoutez vos " + TITRES[cat].toLowerCase() + " avec le bouton « Ajouter »."));
    }
    cherche.addEventListener("input", tableau);
    $("p-acts").replaceChildren(
      h("button", { class: "abtn", onclick: () => exporter(visibles(), cat) }, "Exporter (CSV)"),
      h("button", { class: "abtn main", onclick: () => formContact(null, cat) }, "+ Ajouter" + (cat ? " : " + CATS[cat].toLowerCase() : " un contact")));
    $("p-body").replaceChildren(h("div", { class: "tools" }, cherche, h("span", { class: "form-note", style: "align-self:center" }, l.length + " fiche(s)")), corps);
    tableau();
  }
  function formContact(c, cat) {
    const n = !c; c = c || { categorie: cat || "client", type: cat === "fournisseur" ? "morale" : "physique", statut: "actif" };
    const liste = (nom, valeurs, v) => h("select", { name: nom }, Object.keys(valeurs).map(k => h("option", { value: k, selected: k === v }, valeurs[k])));
    fenetre(n ? "Nouveau contact" : "Fiche de " + c.nom, [
      h("div", { class: "two" }, h("label", null, "Catégorie", liste("categorie", CATS, c.categorie)), h("label", null, "Type", liste("type", { physique: "Particulier (personne physique)", morale: "Entreprise (personne morale)" }, c.type))),
      h("div", { class: "two" }, champ("nom", "Nom complet (personne ou contact)", c.nom, { requis: true }), champ("fonction", "Fonction ou poste", c.fonction)),
      champ("societe", "Raison sociale (entreprise)", c.societe),
      h("div", { class: "two" }, champ("telephone", "Téléphone", c.telephone, { type: "tel" }), champ("email", "E-mail", c.email, { type: "email" })),
      champ("adresse", "Adresse", c.adresse),
      h("div", { class: "two" }, champ("ville", "Ville", c.ville), champ("province", "Province", c.province)),
      h("fieldset", null, h("legend", null, "Identification légale (entreprise)"),
        h("div", { class: "two" }, champ("rccm", "RCCM", c.rccm), champ("id_nat", "Id. Nat.", c.id_nat)), champ("numero_impot", "Numéro Impôt", c.numero_impot)),
      champ("notes", "Notes internes (produits fournis, conditions, poste occupé…)", c.notes, { long: true }),
      h("label", null, "Statut", liste("statut", { actif: "Actif", "archivé": "Archivé" }, c.statut)),
      n ? null : h("p", { class: "form-note" }, "Origine : " + SOURCES[c.source] + " · fiche créée le " + date(c.created_at))
    ], d => {
      const f = {}; ["categorie", "type", "statut"].forEach(k => { f[k] = d.get(k); });
      ["fonction", "societe", "telephone", "email", "adresse", "ville", "province", "rccm", "id_nat", "numero_impot", "notes"].forEach(k => { f[k] = vide(d.get(k)); });
      f.nom = d.get("nom").trim(); f.updated_at = new Date().toISOString();
      f.cle = (f.telephone || "").replace(/[^0-9]/g, "") || (f.email || "").toLowerCase() || null;
      return (n ? DB.ajouter("contacts", f) : DB.modifier("contacts", "id=eq." + c.id, f)).catch(x => { throw new Error(/duplicate|unique/i.test(x.message) ? "une fiche existe déjà avec ce téléphone ou cet e-mail." : x.message); });
    });
  }
  function exporter(lignes, cat) {
    const cols = ["categorie", "type", "nom", "societe", "fonction", "telephone", "email", "adresse", "ville", "province", "rccm", "id_nat", "numero_impot", "source", "statut", "notes"];
    const csv = [cols.join(";")].concat(lignes.map(c => cols.map(k => '"' + String(c[k] == null ? "" : c[k]).replace(/"/g, '""') + '"').join(";"))).join("\r\n");
    const a = h("a", { href: URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" })), download: "repertoire-" + (cat || "contacts") + ".csv" });
    document.body.append(a); a.click(); a.remove();
  }

  // ───────── Ordre du menu du site ─────────
  const ENTREES = { "a-propos": "À propos", services: "Services", atouts: "Nos atouts", methode: "Méthode", boutique: "Boutique", contact: "Demander un devis (bouton)" };
  async function vueMenu() {
    $("p-title").textContent = "Menu du site";
    const r = (await DB.lister("reglages", "select=menu"))[0];
    let ordre = (r.menu || []).filter(k => ENTREES[k]); Object.keys(ENTREES).forEach(k => { if (!ordre.includes(k)) ordre.push(k); });
    const liste = h("ol", { class: "order" }), ok = h("span", { class: "okmsg", role: "status" });
    function dessiner() {
      liste.replaceChildren(...ordre.map((k, i) => h("li", null, h("i", null, String(i + 1)), h("span", null, ENTREES[k]),
        h("button", { class: "abtn small", type: "button", disabled: i === 0, "aria-label": "Monter " + ENTREES[k], onclick: () => { ordre.splice(i - 1, 0, ordre.splice(i, 1)[0]); dessiner(); } }, "↑"),
        h("button", { class: "abtn small", type: "button", disabled: i === ordre.length - 1, "aria-label": "Descendre " + ENTREES[k], onclick: () => { ordre.splice(i + 1, 0, ordre.splice(i, 1)[0]); dessiner(); } }, "↓"))));
      ok.textContent = "";
    }
    dessiner();
    $("p-body").replaceChildren(h("div", { class: "set" }, h("h3", null, "Ordre des menus"),
      h("p", { class: "form-note" }, "Utilisez les flèches pour réorganiser la barre de menu du site, puis enregistrez. L'ordre s'applique aux trois langues ; « Mon compte » et le choix de la langue restent à droite."),
      liste),
      h("div", { class: "set-foot" }, h("button", { class: "abtn main", type: "button", onclick: async () => {
        try { await DB.modifier("reglages", "id=is.true", { menu: ordre }); try { localStorage.setItem("ar-menu", JSON.stringify(ordre)); } catch (x) {} erreur(); ok.textContent = "Ordre enregistré."; } catch (x) { erreur(x); } } }, "Enregistrer l'ordre"), ok));
  }

  if (!DB || !DB.actif) { ecran("login"); $("login-err").textContent = "La base de données n'est pas configurée dans config.js."; }
  else ouvrir();
})();
