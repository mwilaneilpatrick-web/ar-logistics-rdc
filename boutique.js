(function () {
  "use strict";
  const CFG = window.AR_CONFIG || {};
  let PRODUITS = window.AR_PRODUITS || [];
  const DB = window.AR_DB || { actif: false };
  const DEVISE = CFG.devise || "USD";
  const LANG = window.AR_LANG || "fr", ROOT = window.AR_ROOT || "", TXT = window.AR_T || {}, TRAD = window.AR_TRADUCTIONS || {};
  const LOCALE = { fr: "fr-FR", en: "en-GB", zh: "zh-CN" }[LANG];
  const t = k => TXT[k] || k;
  // Texte traduit d'un produit (nom, desc), d'une catégorie ou d'une unité ; français à défaut
  const tp = (p, champ) => (LANG !== "fr" && p[champ + "_" + LANG]) || p[champ];
  const tr = mot => (LANG !== "fr" && TRAD[mot] && TRAD[mot][LANG === "en" ? 0 : 1]) || mot;
  const CLE = "ar-panier-v1";
  const $ = id => document.getElementById(id);

  // ── Icônes par catégorie (utilisées quand un produit n'a pas de photo) ──
  const I = p => '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>";
  const ICONES = {
    "Ciment & Béton": I('<path d="M12 10h24l3 6v22a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2V16z"/><path d="M9 16h30M18 25h12M18 31h12"/>'),
    "Fer & Armatures": I('<path d="M6 34L34 6M12 40L40 12M9 37l3 3M15 31l3 3M21 25l3 3M27 19l3 3M33 13l3 3"/>'),
    "Tôles & Toiture": I('<path d="M4 20c3-4 5-4 8 0s5 4 8 0 5-4 8 0 5 4 8 0 5-4 8 0"/><path d="M4 30c3-4 5-4 8 0s5 4 8 0 5-4 8 0 5 4 8 0 5-4 8 0"/>'),
    "Carrelage": I('<rect x="7" y="7" width="34" height="34" rx="2"/><path d="M24 7v34M7 24h34"/>'),
    "Peinture": I('<path d="M12 16h24v22a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3z"/><path d="M10 16h28M16 16c0-8 16-8 16 0M20 24v6"/>'),
    "Sanitaires": I('<path d="M24 6s10 12 10 20a10 10 0 0 1-20 0c0-8 10-20 10-20z"/>'),
    "Outillage": I('<path d="M30 8a9 9 0 0 0-8 12L8 34a4 4 0 0 0 6 6l14-14a9 9 0 0 0 12-8l-6 4-4-4z"/>'),
    "Électricité & Luminaires": I('<path d="M18 36h12M20 41h8M24 6a12 12 0 0 0-8 21c1.500 1.400 2 3 2 5h12c0-2 .5-3.600 2-5A12 12 0 0 0 24 6z"/>')
  };
  const ICONE_DEFAUT = I('<path d="M6 16l18-9 18 9v18l-18 9-18-9z"/><path d="M6 16l18 9 18-9M24 25v18"/>');

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const prix = n => new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 }).format(n) + " " + DEVISE;
  const parId = id => PRODUITS.find(p => p.id === id);

  // ── Panier (mémorisé dans le navigateur du client) ──
  let panier = {};
  try { panier = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { panier = {}; }
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(panier)); } catch (e) {} };

  const lignes = () => Object.keys(panier).map(id => ({ p: parId(id), q: panier[id] }));
  const total = () => lignes().reduce((s, l) => s + (l.p.prix || 0) * l.q, 0);
  const aDevis = () => lignes().some(l => l.p.prix == null);
  const texteTotal = () => prix(total()) + (aDevis() ? t("plusQuote") : "");

  // ── Catalogue ──
  let categorie = "Tous", recherche = "";
  let cats = ["Tous"];

  function rendreFiltres() {
    $("filters").innerHTML = cats.map(c =>
      '<button class="chip" type="button" aria-pressed="' + (c === categorie) + '" data-cat="' + esc(c) + '">' + esc(c === "Tous" ? t("all") : tr(c)) + "</button>").join("");
  }

  function rendreProduits() {
    const q = recherche.trim().toLowerCase();
    const liste = PRODUITS.filter(p =>
      (categorie === "Tous" || p.cat === categorie) &&
      (!q || (p.nom + " " + p.cat + " " + p.desc + " " + tp(p, "nom") + " " + tr(p.cat) + " " + tp(p, "desc")).toLowerCase().includes(q)));
    $("products").innerHTML = liste.length ? liste.map(p =>
      '<article class="product" data-id="' + esc(p.id) + '">' +
        '<div class="thumb" data-voir role="button" tabindex="0" aria-label="' + esc(t("details") + " : " + tp(p, "nom")) + '"><span class="tag">' + esc(tr(p.cat)) + "</span>" +
          (p.image ? '<img src="' + esc(/^https?:/.test(p.image) ? p.image : ROOT + p.image) + '" alt="' + esc(tp(p, "nom")) + '" loading="lazy">' : (ICONES[p.cat] || ICONE_DEFAUT)) +
        "</div>" +
        '<div class="info">' +
          '<h3><button type="button" class="voir" data-voir>' + esc(tp(p, "nom")) + "</button></h3>" +
          '<p class="desc">' + esc(tp(p, "desc")) + "</p>" +
          '<div class="price">' + (p.prix == null ? esc(t("onRequest")) : prix(p.prix) + " <small>/ " + esc(tr(p.unite)) + "</small>") + "</div>" +
          '<div class="buy">' +
            '<div class="qty"><button type="button" data-step="-1" aria-label="' + esc(t("less")) + '">−</button>' +
              '<input type="number" min="1" value="1" inputmode="numeric" aria-label="' + esc(t("qty")) + '">' +
              '<button type="button" data-step="1" aria-label="' + esc(t("more")) + '">+</button></div>' +
            '<button class="btn btn-add" type="button" data-add="' + esc(p.id) + '">' + esc(t("add")) + "</button>" +
          "</div>" +
        "</div>" +
      "</article>").join("")
      : '<p class="empty">' + esc(t("noResult")) + "</p>";
  }

  // ── Panier : affichage ──
  function rendrePanier() {
    const n = lignes().reduce((s, l) => s + l.q, 0);
    $("cart-count").textContent = n;
    $("total").textContent = texteTotal();
    $("go-checkout").disabled = n === 0;
    $("go-checkout").style.opacity = n === 0 ? .5 : 1;
    $("view-cart").innerHTML = n === 0
      ? '<p class="empty">' + esc(t("emptyCart")) + "</p>"
      : lignes().map(l =>
        '<div class="line-item" data-id="' + esc(l.p.id) + '">' +
          "<div><b>" + esc(tp(l.p, "nom")) + '</b><div class="sub">' + (l.p.prix == null ? esc(t("onRequest")) : prix(l.p.prix) + " / " + esc(tr(l.p.unite))) + "</div></div>" +
          '<div class="lt">' + (l.p.prix == null ? esc(t("quoteLine")) : prix(l.p.prix * l.q)) + "</div>" +
          '<div class="ctrl"><div class="qty"><button type="button" data-step="-1" aria-label="' + esc(t("less")) + '">−</button>' +
            '<input type="number" min="1" value="' + l.q + '" inputmode="numeric" aria-label="' + esc(t("qty")) + '">' +
            '<button type="button" data-step="1" aria-label="' + esc(t("more")) + '">+</button></div>' +
            '<button class="link-btn" type="button" data-del>' + esc(t("remove")) + "</button></div>" +
        "</div>").join("");
  }

  let dernierFocus = null;
  function ouvrir() {
    dernierFocus = document.activeElement;
    rendrePanier();
    $("drawer").classList.add("open"); $("overlay").classList.add("open");
    document.body.style.overflow = "hidden";
    $("close-cart").focus();
  }
  function fermer() {
    $("drawer").classList.remove("open"); $("overlay").classList.remove("open");
    document.body.style.overflow = "";
    if (dernierFocus) dernierFocus.focus();
  }

  let minuterie;
  function toast(msg) {
    const t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(minuterie); minuterie = setTimeout(() => t.classList.remove("show"), 2200);
  }

  const lireQte = input => Math.max(1, Math.min(9999, parseInt(input.value, 10) || 1));

  // ── Événements : catalogue ──
  $("filters").addEventListener("click", e => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    categorie = b.dataset.cat; rendreFiltres(); rendreProduits();
  });
  $("search").addEventListener("input", e => { recherche = e.target.value; rendreProduits(); });

  // Fiche produit agrandie
  let ficheId = null;
  function voir(id) {
    const p = parId(id); if (!p) return;
    ficheId = id;
    $("pd-cat").textContent = tr(p.cat); $("pd-nom").textContent = tp(p, "nom"); $("pd-desc").textContent = tp(p, "desc");
    $("pd-prix").innerHTML = p.prix == null ? esc(t("onRequest")) : prix(p.prix) + " <small>/ " + esc(tr(p.unite)) + "</small>";
    $("pd-unite").textContent = tr(p.unite); $("pd-ref").textContent = p.id; $("pd-qty").value = 1;
    $("pd-img").innerHTML = p.image ? '<img src="' + esc(/^https?:/.test(p.image) ? p.image : ROOT + p.image) + '" alt="' + esc(tp(p, "nom")) + '">' : (ICONES[p.cat] || ICONE_DEFAUT);
    $("pdlg").showModal();
  }
  $("pd-close").addEventListener("click", () => $("pdlg").close());
  $("pdlg").addEventListener("click", e => {
    if (e.target === $("pdlg")) return $("pdlg").close();          // clic sur le fond
    const pas = e.target.closest("[data-step]");
    if (pas) $("pd-qty").value = Math.max(1, lireQte($("pd-qty")) + Number(pas.dataset.step));
  });
  $("pd-add").addEventListener("click", () => {
    const q = lireQte($("pd-qty"));
    panier[ficheId] = Math.min(9999, (panier[ficheId] || 0) + q); sauver(); rendrePanier();
    $("pdlg").close(); toast(t("added") + q + " × " + tp(parId(ficheId), "nom"));
  });
  $("products").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches(".thumb[data-voir]")) { e.preventDefault(); voir(e.target.closest(".product").dataset.id); } });

  $("products").addEventListener("click", e => {
    const fiche = e.target.closest("[data-voir]");
    if (fiche) return voir(fiche.closest(".product").dataset.id);
    const pas = e.target.closest("[data-step]");
    if (pas) { const i = pas.parentNode.querySelector("input"); i.value = Math.max(1, lireQte(i) + Number(pas.dataset.step)); return; }
    const add = e.target.closest("[data-add]");
    if (add) {
      const i = add.closest(".product").querySelector(".qty input"), q = lireQte(i);
      panier[add.dataset.add] = Math.min(9999, (panier[add.dataset.add] || 0) + q);
      sauver(); rendrePanier(); i.value = 1;
      toast(t("added") + q + " × " + tp(parId(add.dataset.add), "nom"));
    }
  });

  // ── Événements : panier ──
  $("view-cart").addEventListener("click", e => {
    const li = e.target.closest(".line-item"); if (!li) return;
    const id = li.dataset.id, pas = e.target.closest("[data-step]");
    if (pas) { panier[id] = Math.max(1, panier[id] + Number(pas.dataset.step)); }
    else if (e.target.closest("[data-del]")) { delete panier[id]; }
    else return;
    sauver(); rendrePanier();
  });
  $("view-cart").addEventListener("change", e => {
    const li = e.target.closest(".line-item"); if (!li || e.target.tagName !== "INPUT") return;
    panier[li.dataset.id] = lireQte(e.target); sauver(); rendrePanier();
  });

  $("open-cart").addEventListener("click", ouvrir);
  $("close-cart").addEventListener("click", fermer);
  $("overlay").addEventListener("click", fermer);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && $("drawer").classList.contains("open")) fermer(); });
  $("go-checkout").addEventListener("click", () => { if (lignes().length) location.href = "commande.html"; });

  // ── Démarrage (menu et pied de page : voir site.js) ──
  $("notice").hidden = !CFG.prixIndicatifs;
  function demarrer() {
    cats = ["Tous"].concat([...new Set(PRODUITS.map(p => p.cat))]);
    Object.keys(panier).forEach(id => { if (!parId(id) || !(panier[id] > 0)) delete panier[id]; });
    rendreFiltres(); rendreProduits(); rendrePanier();
  }
  demarrer();   // affichage immédiat avec le catalogue du fichier produits.js
  // Puis, si la base contient un catalogue, c'est lui qui fait foi
  if (DB.actif) DB.lister("produits", "select=*&actif=is.true&order=ordre.asc,nom.asc").then(lignes => {
    if (!lignes || !lignes.length) return;
    PRODUITS = lignes.map(r => ({ id: r.id, nom: r.nom, cat: r.cat, prix: r.prix == null ? null : Number(r.prix), unite: r.unite, desc: r.description || "",
      image: r.image || "", nom_en: r.nom_en, desc_en: r.desc_en, nom_zh: r.nom_zh, desc_zh: r.desc_zh }));
    demarrer();
  }).catch(() => {});
})();
