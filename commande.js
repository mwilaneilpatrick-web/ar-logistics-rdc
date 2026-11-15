// Page « Finaliser la commande » : réception (retrait ou livraison par zone), paiement, vérification, envoi.
// Les montants affichés ici sont indicatifs : la base recalcule prix, frais et TVA à l'envoi.
// Paiement par mobile money ou carte : la saisie est contrôlée, mais la confirmation reste désactivée
// tant qu'aucun prestataire de paiement n'est branché (réglage « paiement_en_ligne_actif » de la base).
(function () {
  "use strict";
  const CFG = window.AR_CONFIG || {}, DB = window.AR_DB || { actif: false }, TXT = window.AR_T || {};
  const LANG = window.AR_LANG || "fr", ROOT = window.AR_ROOT || "", DEVISE = CFG.devise || "USD", CLE = "ar-panier-v1";
  const LOCALE = { fr: "fr-FR", en: "en-GB", zh: "zh-CN" }[LANG];
  const $ = id => document.getElementById(id), t = (k, op) => (TXT[k] || k).replace("{op}", op || "").replace("{m}", op || "");
  const form = $("order");
  const prix = n => new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 }).format(n) + " " + DEVISE;
  const tp = (p, c) => (LANG !== "fr" && p[c + "_" + LANG]) || p[c];

  // ───────── Logos des moyens de paiement ─────────
  // Repères simplifiés aux couleurs des marques. Pour un opérateur, une image officielle peut être
  // indiquée dans l'administration (Paiement et livraison > Logo) : elle remplace alors ce repère.
  const mot = (txt, couleur, extra) => '<text x="32" y="25" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="' + (extra || 12) + '" fill="' + couleur + '">' + txt + "</text>";
  const cadre = (fond, contenu) => '<svg viewBox="0 0 64 40" role="img" aria-hidden="true"><rect width="64" height="40" rx="4" fill="' + fond + '"/>' + contenu + "</svg>";
  const LOGOS = {
    "Visa": cadre("#fff", '<text x="32" y="27" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-style="italic" font-size="19" fill="#1a1f71">VISA</text>'),
    "Mastercard": cadre("#fff", '<circle cx="25" cy="20" r="11" fill="#eb001b"/><circle cx="39" cy="20" r="11" fill="#f79e1b"/><path d="M32 11.500a11 11 0 0 1 0 17 11 11 0 0 1 0-17z" fill="#ff5f00"/>'),
    "M-Pesa": cadre("#fff", '<text x="32" y="25" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="13"><tspan fill="#e60000">M-</tspan><tspan fill="#43a82a">PESA</tspan></text>'),
    "Orange Money": cadre("#000", '<rect x="6" y="9" width="22" height="22" fill="#ff7900"/><text x="17" y="28" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="6.500" fill="#fff">orange</text><text x="44" y="23" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="8.500" fill="#fff">Money</text>'),
    "Airtel Money": cadre("#e40000", '<text x="32" y="19" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12" fill="#fff">airtel</text><text x="32" y="31" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="600" font-size="8.500" fill="#fff">money</text>'),
    "Afrimoney": cadre("#7a1f8b", mot("afrimoney", "#fff", 10.500))
  };
  function logo(nom, image) {
    const b = document.createElement("span"); b.className = "paylogo" + (Object.values(IMAGES_OP).includes(image) ? " plein" : ""); b.title = nom;
    if (image) { const i = document.createElement("img"); i.src = /^https?:/.test(image) ? image : ROOT + image; i.alt = nom; b.append(i); }
    else if (LOGOS[nom]) b.innerHTML = LOGOS[nom];
    else b.textContent = nom;
    return b;
  }
  const CARTES = ["Visa", "Mastercard"];
  // Logos officiels fournis ; un opérateur peut en avoir un autre via l'administration (champ « Logo »)
  const IMAGES_OP = { "M-Pesa": "assets/paiement/mpesa.png", "Orange Money": "assets/paiement/orange.png", "Airtel Money": "assets/paiement/airtel.png" };
  const IMAGES_CARTES = { "Visa": "assets/paiement/visa.jpg", "Mastercard": "assets/paiement/mastercard.png" };

  // ───────── Données ─────────
  // ZONES = sous-zones (villes, communes) qui portent les frais ; PROVINCES = zones qui les regroupent
  let PRODUITS = window.AR_PRODUITS || [], ZONES = [], PROVINCES = [];
  let R = { tva_pourcent: 0, frais_livraison: 0, retrait_actif: true, livraison_actif: true, adresse_retrait: "", paiement_reception: true,
    paiement_mobile_money: true, paiement_carte: true, paiement_en_ligne_actif: false, mobile_money: [] };
  let panier = {}, carte = "";
  let connu = null;   // fiche du client connecté : nom, téléphone, e-mail et adresse enregistrés
  try { panier = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) {}

  const lignes = () => Object.keys(panier).map(id => ({ p: PRODUITS.find(x => x.id === id), q: panier[id] })).filter(l => l.p && l.q > 0);
  const choix = nom => (form.querySelector("[name=" + nom + "]:checked") || {}).value;
  const operateurs = () => (R.mobile_money || []).filter(o => o.actif);
  const operateur = () => operateurs().find(o => o.operateur === form.paiement_operateur.value);
  const adresseEnregistree = () => !!(connu && connu.adresseOk && choix("adresse_choix") === "enregistree");
  const zoneId = () => adresseEnregistree() ? connu.zone_id : form.zone_id.value;
  const zone = () => ZONES.find(z => z.id === zoneId());
  const prefixes = o => String((o && o.prefixes) || "").split(/[^0-9]+/).filter(Boolean);
  const enLigne = () => ["mobile_money", "carte"].includes(choix("paiement_methode"));

  function montants() {
    const sous = lignes().reduce((s, l) => s + (l.p.prix || 0) * l.q, 0);
    const z = zone();
    const frais = choix("mode") !== "livraison" ? 0 : ZONES.length ? (z ? Number(z.frais) : 0) : Number(R.frais_livraison) || 0;
    const tva = Math.round((sous + frais) * (Number(R.tva_pourcent) || 0)) / 100;
    return { sous, frais, tva, total: sous + frais + tva, devis: lignes().some(l => l.p.prix == null) };
  }

  function recap() {
    const L = lignes(), m = montants();
    $("co-empty").hidden = L.length > 0; form.hidden = L.length === 0; $("co-sum").hidden = L.length === 0;
    $("sum-lines").replaceChildren(...L.map(l => {
      const d = document.createElement("div");
      const a = document.createElement("span"); a.textContent = l.q + " × " + tp(l.p, "nom");
      const b = document.createElement("span"); b.textContent = l.p.prix == null ? t("quoteLine") : prix(l.p.prix * l.q);
      d.append(a, b); return d;
    }));
    $("sum-sub").textContent = prix(m.sous);
    $("sum-ship").textContent = choix("mode") === "livraison" && ZONES.length && !zone() ? t("zoneFirst") : m.frais ? prix(m.frais) : t("free");
    $("pay-rule").textContent = t(choix("mode") === "livraison" ? "payRuleDelivery" : "payRulePickup");
    $("sum-vat-rate").textContent = Number(R.tva_pourcent) + " %";
    $("sum-vat").textContent = prix(m.tva);
    $("sum-total").textContent = prix(m.total) + (m.devis ? t("plusQuote") : "");
  }

  // ───────── Contrôle du numéro mobile money : le préfixe doit être celui de l'opérateur choisi ─────────
  const chiffresTel = () => form.paiement_numero.value.replace(/\D/g, "").replace(/^243/, "").replace(/^0/, "");
  function controleNumero() {
    const o = operateur(), d = chiffresTel(), pf = prefixes(o), hint = $("mm-hint");
    const liste = pf.length ? t("mmPrefixes", o.operateur) + " " + pf.map(p => "+243 " + p).join(", ") : "";
    let msg = liste, ok = false, err = false;
    if (o && d) {
      if (pf.length && !pf.some(p => d.startsWith(p))) { msg = t("mmWrongOp", o.operateur) + " " + liste; err = true; }
      else if (d.length !== 9) { msg = t("mmIncomplete"); err = d.length > 9; }
      else { msg = t("mmValid", o.operateur); ok = true; }
    }
    hint.textContent = msg; hint.className = "hint" + (err ? " bad" : ok ? " good" : "");
    form.paiement_numero.setAttribute("aria-invalid", err);
    return ok;
  }

  // ───────── Contrôle de la carte (rien n'est enregistré ni envoyé) ─────────
  const luhn = n => { let s = 0; [...n].reverse().forEach((c, i) => { let d = Number(c); if (i % 2) { d *= 2; if (d > 9) d -= 9; } s += d; }); return n.length >= 13 && s % 10 === 0; };
  const marque = n => /^4/.test(n) ? "Visa" : (/^5[1-5]/.test(n) || (Number(n.slice(0, 4)) >= 2221 && Number(n.slice(0, 4)) <= 2720)) ? "Mastercard" : null;
  function controleCarte() {
    const n = $("card-number").value.replace(/\D/g, ""), e = $("card-expiry").value, c = $("card-cvv").value;
    const h1 = $("card-number-hint"), h2 = $("card-other-hint");
    const errN = !n ? "" : n.length < 16 ? t("cardIncomplete") : !luhn(n) ? t("cardInvalid") : marque(n) !== carte ? t("cardWrongBrand", carte) : "";
    h1.textContent = errN; h1.className = "hint" + (errN && n.length >= 16 ? " bad" : "");
    const [mm, yy] = e.split("/"), auj = new Date();
    const errE = !e ? "" : !/^\d{2}\/\d{2}$/.test(e) || Number(mm) < 1 || Number(mm) > 12 ? t("cardFormat")
      : Number("20" + yy) < auj.getFullYear() || (Number("20" + yy) === auj.getFullYear() && Number(mm) < auj.getMonth() + 1) ? t("cardExpired") : "";
    const errC = c && c.length < 3 ? t("cardCvv") : "";
    h2.textContent = [errE, errC].filter(Boolean).join(" ") || t("cardNotStored"); h2.className = "hint" + (errE === t("cardExpired") ? " bad" : "");
  }
  $("card-number").addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})(?=.)/g, "$1 "); controleCarte(); });
  $("card-expiry").addEventListener("input", e => { const d = e.target.value.replace(/\D/g, "").slice(0, 4); e.target.value = d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d; controleCarte(); });
  $("card-cvv").addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 3); controleCarte(); });
  form.paiement_numero.addEventListener("input", e => { e.target.value = e.target.value.replace(/[^\d\s]/g, ""); etat(); });

  // Boutons-logos : opérateurs mobile money et types de carte
  function choisir(zoneId, noms, valeur, surChoix, images) {
    $(zoneId).replaceChildren(...noms.map(nom => {
      const b = document.createElement("button"); b.type = "button"; b.className = "pick"; b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", nom === valeur); b.setAttribute("aria-label", nom);
      b.append(logo(nom, images && images[nom])); b.addEventListener("click", () => surChoix(nom));
      return b;
    }));
  }
  function pickers() {
    const ops = operateurs(), images = {}; ops.forEach(o => { images[o.operateur] = o.logo || IMAGES_OP[o.operateur]; });
    if (!operateur() && ops[0]) form.paiement_operateur.value = ops[0].operateur;
    choisir("mm-picker", ops.map(o => o.operateur), form.paiement_operateur.value, nom => { form.paiement_operateur.value = nom; pickers(); etat(); }, images);
    if (!carte) carte = CARTES[0];
    choisir("card-picker", CARTES, carte, nom => { carte = nom; pickers(); etat(); }, IMAGES_CARTES);
    const o = operateur();
    $("mm-label").textContent = o ? t("numberOf", o.operateur) : "";
    form.paiement_numero.placeholder = (prefixes(o)[0] || "81") + " 000 0000";
    $("card-num-label").textContent = t("cardNumberOf", carte);
  }

  function etat() {
    const mode = choix("mode"), meth = choix("paiement_methode");
    $("ship-fields").hidden = mode !== "livraison";
    // Client connecté avec une adresse enregistrée : il choisit entre elle et une autre adresse
    $("addr-choice").hidden = !(mode === "livraison" && connu && connu.adresseOk);
    const saisie = mode === "livraison" && !adresseEnregistree();
    $("addr-fields").hidden = !saisie;
    form.adresse.required = saisie;
    $("zone-field").hidden = !ZONES.length; form.zone_id.required = form.province_id.required = saisie && ZONES.length > 0;
    $("mm-fields").hidden = meth !== "mobile_money";
    $("card-fields").hidden = meth !== "carte";
    const numeroOk = meth === "mobile_money" ? controleNumero() : true;
    if (meth === "carte") controleCarte();
    // Paiement en ligne non branché : on laisse saisir, mais la confirmation est désactivée
    const bloque = enLigne() && !R.paiement_en_ligne_actif;
    $("online-off").hidden = !bloque;
    $("online-off").textContent = bloque ? t("onlineOff", t(meth === "carte" ? "methCard" : "methMm")) : "";
    form.querySelector("button[type=submit]").disabled = bloque || !DB.actif || (meth === "mobile_money" && !numeroOk);
    recap();
  }

  function sousZones() {
    const option = (v, txt) => { const o = document.createElement("option"); o.value = v; o.textContent = txt; return o; };
    const actuelle = form.zone_id.value, liste = ZONES.filter(z => z.parent_id === form.province_id.value);
    form.zone_id.replaceChildren(option("", t("chooseZone")), ...liste.map(z => option(z.id, z.nom + " — " + (Number(z.frais) > 0 ? prix(Number(z.frais)) : t("free")))));
    form.zone_id.value = liste.some(z => z.id === actuelle) ? actuelle : "";
    form.zone_id.disabled = !form.province_id.value;
  }
  form.province_id.addEventListener("change", sousZones);

  function appliquerReglages() {
    const opt = (nom, val, actif) => { const el = form.querySelector("[name=" + nom + "][value=" + val + "]"); el.closest(".opt").hidden = !actif; el.disabled = !actif; if (!actif) el.checked = false; };
    opt("mode", "retrait", R.retrait_actif); opt("mode", "livraison", R.livraison_actif);
    opt("paiement_methode", "reception", R.paiement_reception);
    opt("paiement_methode", "mobile_money", R.paiement_mobile_money && operateurs().length > 0);
    opt("paiement_methode", "carte", R.paiement_carte);
    ["mode", "paiement_methode"].forEach(n => { if (!choix(n)) { const p = form.querySelector("[name=" + n + "]:not(:disabled)"); if (p) p.checked = true; } });
    $("pickup-addr").textContent = R.adresse_retrait || "";
    // Provinces, puis villes et communes de la province choisie
    const option = (v, txt) => { const o = document.createElement("option"); o.value = v; o.textContent = txt; return o; };
    const provActuelle = form.province_id.value;
    form.province_id.replaceChildren(option("", t("chooseProvince")), ...PROVINCES.map(p => option(p.id, p.nom)));
    form.province_id.value = PROVINCES.some(p => p.id === provActuelle) ? provActuelle : PROVINCES.length === 1 ? PROVINCES[0].id : "";
    sousZones();
    const fr = ZONES.map(z => Number(z.frais));
    $("ship-fee").textContent = !ZONES.length ? (Number(R.frais_livraison) > 0 ? prix(Number(R.frais_livraison)) : t("free"))
      : Math.max(...fr) === 0 ? t("free") : Math.min(...fr) === Math.max(...fr) ? prix(fr[0]) : prix(Math.min(...fr)) + " – " + prix(Math.max(...fr));
    // Logos sur les lignes de choix
    const mm = form.querySelector('[data-logos="mm"]'), cb = form.querySelector('[data-logos="card"]');
    mm.replaceChildren(...operateurs().map(o => logo(o.operateur, o.logo || IMAGES_OP[o.operateur])));
    cb.replaceChildren(...CARTES.map(n => logo(n, IMAGES_CARTES[n])));
    pickers(); etat();
  }

  const ERREURS = { ANTIROBOT: "errRobot", TROP_DE_COMMANDES: "errTooMany", MODE_INDISPONIBLE: "errUnavailable", PAIEMENT_INDISPONIBLE: "errUnavailable",
    PAIEMENT_EN_LIGNE_INACTIF: "errUnavailable", ADRESSE_REQUISE: "errAddress", ZONE_REQUISE: "errZone", PANIER_INVALIDE: "errCart" };
  let enCours = false;
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (enCours || !lignes().length) return;
    const note = $("co-note"), d = new FormData(form), meth = d.get("paiement_methode"), mm = meth === "mobile_money";
    if (enLigne() && !R.paiement_en_ligne_actif) return;
    enCours = true; note.style.color = ""; note.textContent = t("sending");
    try {
      const r = await DB.rpc("passer_commande", Object.assign({
        client_nom: connu ? connu.nom : d.get("nom"), client_tel: connu ? connu.tel : d.get("tel"), client_email: connu ? connu.email : d.get("email"), langue: LANG,
        mode: d.get("mode"), zone_id: d.get("mode") === "livraison" ? zoneId() : "",
        adresse: d.get("mode") !== "livraison" ? "" : adresseEnregistree() ? connu.adresseTexte : d.get("adresse"), notes: d.get("notes"),
        paiement_methode: meth, paiement_operateur: mm ? d.get("paiement_operateur") : meth === "carte" ? carte : "",
        paiement_numero: mm ? "+243" + chiffresTel() : "",
        lignes: lignes().map(l => ({ id: l.p.id, nom: l.p.nom, quantite: l.q, prix: l.p.prix, unite: l.p.unite }))
      }, DB.defi(form)));
      $("done-num").textContent = r.numero;
      $("done-total").textContent = prix(Number(r.total)) + (r.avec_devis ? t("plusQuote") : "");
      $("done-pay").textContent = mm ? t("doneMm") : meth === "carte" ? t("doneCard") : d.get("mode") === "retrait" ? t("donePickup") : t("doneDelivery");
      try { localStorage.removeItem(CLE); } catch (x) {}
      $("co-main").hidden = true; $("co-done").hidden = false; window.scrollTo(0, 0);
    } catch (err) {
      const code = Object.keys(ERREURS).find(k => String(err.message).includes(k));
      note.textContent = t(code ? ERREURS[code] : "sendError"); note.style.color = "#b81f17";
      DB.poserDefi(form).catch(() => {});   // une question ne sert qu'une fois
    }
    enCours = false;
  });
  form.addEventListener("change", etat);

  async function demarrer() {
    recap();
    if (!DB.actif) { $("co-note").textContent = t("notSetUp"); etat(); return; }
    DB.poserDefi(form).catch(() => {});
    DB.lister("produits", "select=*&actif=is.true").then(l => {
      if (l && l.length) { PRODUITS = l.map(r => ({ id: r.id, nom: r.nom, prix: r.prix == null ? null : Number(r.prix), unite: r.unite, nom_en: r.nom_en, nom_zh: r.nom_zh })); recap(); }
    }).catch(() => {});
    try {
      const [r, z] = await Promise.all([DB.lister("reglages", "select=*"), DB.lister("zones_livraison", "select=*&actif=is.true&order=ordre.asc,nom.asc")]);
      if (r && r[0]) R = r[0];
      const tout = z || [], parents = tout.filter(x => !x.parent_id);
      ZONES = tout.filter(x => x.parent_id && parents.some(p => p.id === x.parent_id));
      PROVINCES = parents.filter(p => ZONES.some(x => x.parent_id === p.id));   // une province sans ville n'est pas proposée
    } catch (e) {}
    appliquerReglages();
    // Client connecté : ses coordonnées sont déjà connues, on ne les redemande pas
    const acc = $("co-account");
    if (DB.connecte) {
      let c = null;
      try { c = (await DB.lister("clients", "select=*&id=eq." + DB.utilisateur.id))[0] || null; } catch (e) {}
      if (c) {
        const zn = ZONES.find(z => z.id === c.zone_id), pv = zn && PROVINCES.find(p => p.id === zn.parent_id);
        const lieu = zn ? (pv ? pv.nom + " › " : "") + zn.nom : (c.ville || "");
        connu = { nom: c.type === "morale" && c.societe ? c.societe + " — " + c.nom : c.nom, tel: c.telephone, email: DB.email, adresseTexte: [c.adresse, lieu].filter(Boolean).join(", "),
          zone_id: zn ? zn.id : "", adresseOk: !!(c.adresse && (zn || !ZONES.length)) };
        $("known-nom").textContent = connu.nom; $("known-tel").textContent = connu.tel; $("known-mail").textContent = connu.email;
        $("known").hidden = false; $("guest-fields").hidden = true; form.nom.required = form.tel.required = false;
        $("saved-addr").textContent = connu.adresseTexte; acc.textContent = "";
        if (!connu.adresseOk && c.adresse) form.adresse.value = c.adresse;
        $("known-out").addEventListener("click", () => { DB.deconnexion(); location.reload(); });
      } else { acc.textContent = t("signedInAs") + " " + DB.email; form.email.value = DB.email; }
    } else {
      const a = document.createElement("a"); a.href = "compte.html"; a.textContent = t("signInLink");
      acc.replaceChildren(t("guestHint") + " ", a);
    }
    etat();
  }
  appliquerReglages(); demarrer();
})();
