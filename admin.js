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
  let onglet = "commandes";
  $("tabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) montrer(b.dataset.tab); });
  function montrer(nom) {
    onglet = nom; erreur();
    document.querySelectorAll("#tabs [data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === nom));
    $("p-acts").replaceChildren(); $("p-body").replaceChildren(h("p", { class: "vide" }, "Chargement…"));
    ({ commandes: vueCommandes, devis: vueDevis, produits: vueProduits, equipe: vueEquipe, admins: vueAdmins })[nom]().catch(erreur);
  }
  async function compteurs() {
    for (const t of ["commandes", "devis"]) {
      try {
        const n = (await DB.lister(t, "select=id&statut=eq.nouvelle")).length;
        $("b-" + t).hidden = !n; $("b-" + t).textContent = n;
      } catch (e) {}
    }
  }
  function choixStatut(table, ligne, statuts) {
    return h("select", { "aria-label": "Statut", onchange: async e => {
      try { await DB.modifier(table, "id=eq." + ligne.id, { statut: e.target.value }); ligne.statut = e.target.value; e.target.closest(".rec").classList.toggle("new", ligne.statut === "nouvelle"); compteurs(); erreur(); }
      catch (x) { erreur(x); e.target.value = ligne.statut; }
    } }, statuts.map(s => h("option", { value: s, selected: s === ligne.statut }, s)));
  }
  const dl = paires => h("dl", null, paires.filter(p => p[1]).flatMap(p => [h("dt", null, p[0]), h("dd", null, p[1])]));
  const tel = t => h("a", { href: "tel:" + String(t).replace(/[^+\d]/g, "") }, t);

  // ───────── Commandes ─────────
  async function vueCommandes() {
    $("p-title").textContent = "Commandes de la boutique";
    const l = await DB.lister("commandes", "select=*&order=created_at.desc&limit=200");
    if (!l.length) return $("p-body").replaceChildren(h("p", { class: "vide" }, "Aucune commande pour le moment."));
    $("p-body").replaceChildren(h("div", { class: "cards" }, l.map(c =>
      h("article", { class: "rec" + (c.statut === "nouvelle" ? " new" : "") },
        h("div", { class: "rec-top" }, h("div", null, h("b", null, c.client_nom), " ", h("span", { class: "date" }, "· " + date(c.created_at))),
          choixStatut("commandes", c, ["nouvelle", "confirmée", "livrée", "annulée"])),
        h("ul", null, (c.lignes || []).map(x => h("li", null, x.quantite + " × " + x.nom + " — " + (x.prix == null ? "sur devis" : prix(x.prix * x.quantite))))),
        dl([["Total", prix(c.total) + (c.avec_devis ? " + devis" : "")], ["Téléphone", tel(c.client_tel)], ["Livraison", c.adresse], ["Remarques", c.notes], ["Langue", LANGUES[c.langue]]])))));
  }

  // ───────── Devis ─────────
  async function vueDevis() {
    $("p-title").textContent = "Demandes de devis";
    const l = await DB.lister("devis", "select=*&order=created_at.desc&limit=200");
    if (!l.length) return $("p-body").replaceChildren(h("p", { class: "vide" }, "Aucune demande de devis pour le moment."));
    $("p-body").replaceChildren(h("div", { class: "cards" }, l.map(d =>
      h("article", { class: "rec" + (d.statut === "nouvelle" ? " new" : "") },
        h("div", { class: "rec-top" }, h("div", null, h("b", null, d.nom), " ", h("span", { class: "date" }, "· " + date(d.created_at))),
          choixStatut("devis", d, ["nouvelle", "traitée", "archivée"])),
        dl([["Service", d.service], ["Besoin", d.message], ["Société", d.societe], ["Téléphone", tel(d.tel)], ["Langue", LANGUES[d.langue]]])))));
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
    f.replaceChildren(h("h3", null, titre), contenu, err,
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
    const l = await DB.lister("admin_emails", "select=email&order=email.asc"), moi = (DB.email || "").toLowerCase();
    $("p-acts").replaceChildren(h("button", { class: "abtn main", onclick: () => fenetre("Autoriser une personne",
      [champ("email", "Adresse e-mail du compte", "", { type: "email", requis: true }),
       h("p", { class: "form-note" }, "La personne doit avoir créé son compte avec cette adresse (lien « Créer un compte » de la page de connexion).")],
      d => DB.ajouter("admin_emails", { email: d.get("email").trim().toLowerCase() })) }, "+ Autoriser une personne"));
    $("p-body").replaceChildren(h("div", { class: "tbl-wrap" }, h("table", null,
      h("thead", null, h("tr", null, ["Adresse e-mail", ""].map(t => h("th", null, t)))),
      h("tbody", null, l.map(a => h("tr", null, h("td", null, h("b", null, a.email), a.email.toLowerCase() === moi ? " (vous)" : ""),
        h("td", { class: "acts" }, a.email.toLowerCase() === moi ? null :
          h("button", { class: "abtn small danger", onclick: async () => { if (confirm("Retirer l'accès de " + a.email + " ?")) { try { await DB.supprimer("admin_emails", "email=eq." + encodeURIComponent(a.email)); montrer("admins"); } catch (x) { erreur(x); } } } }, "Retirer l'accès"))))))));
  }

  if (!DB || !DB.actif) { ecran("login"); $("login-err").textContent = "La base de données n'est pas configurée dans config.js."; }
  else ouvrir();
})();
