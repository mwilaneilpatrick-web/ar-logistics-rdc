// Comportements communs à toutes les pages (les coordonnées se règlent dans config.js)
(function () {
  "use strict";
  const CFG = window.AR_CONFIG || {};
  const $ = id => document.getElementById(id);
  const LANG = window.AR_LANG || "fr", ROOT = window.AR_ROOT || "", TXT = window.AR_T || {};
  const DB = window.AR_DB || { actif: false };

  if ($("year")) $("year").textContent = new Date().getFullYear();

  // Coordonnées affichées sur la page Contact
  if ($("c-tel") && CFG.telephone) {
    const t = document.createElement("a"); t.href = "tel:" + CFG.telephone.replace(/[^+\d]/g, ""); t.textContent = CFG.telephone;
    $("c-tel").replaceChildren(t);
  }
  if ($("c-mail") && CFG.email) {
    const m = document.createElement("a"); m.href = "mailto:" + CFG.email; m.textContent = CFG.email;
    $("c-mail").replaceChildren(m);
  }

  // Ordre du menu : réglé dans l'administration (mémorisé pour éviter tout saut à l'affichage)
  const menuEl = $("menu");
  function ordonner(ordre) {
    if (!Array.isArray(ordre) || !menuEl) return;
    const fin = menuEl.querySelector(".acct");
    ordre.forEach(cle => { const li = menuEl.querySelector('[data-menu="' + cle + '"]'); if (li) menuEl.insertBefore(li, fin); });
  }
  try { ordonner(JSON.parse(localStorage.getItem("ar-menu"))); } catch (e) {}
  if (DB.actif && menuEl) DB.lister("reglages", "select=menu,contact_telephone,contact_whatsapp,contact_email").then(r => {
    const g = r && r[0]; if (!g) return;
    if (g.menu) { ordonner(g.menu); try { localStorage.setItem("ar-menu", JSON.stringify(g.menu)); } catch (e) {} }
    // Coordonnées réglées dans l'administration (elles priment sur config.js)
    if (g.contact_telephone && $("c-tel")) { const a = document.createElement("a"); a.href = "tel:" + g.contact_telephone.replace(/[^+\d]/g, ""); a.textContent = g.contact_telephone; $("c-tel").replaceChildren(a); }
    if (g.contact_email && $("c-mail")) { const a = document.createElement("a"); a.href = "mailto:" + g.contact_email; a.textContent = g.contact_email; $("c-mail").replaceChildren(a); }
  }).catch(() => {});

  // En-tête : transparent sur le visuel d'accueil, blanc dès qu'on défile
  const header = document.querySelector("header.site");
  const surDefilement = () => header.classList.toggle("scrolled", window.scrollY > 40);
  if (header.classList.contains("over-hero")) {
    window.addEventListener("scroll", surDefilement, { passive: true }); surDefilement();
  }

  // Menu mobile
  const toggle = document.querySelector(".menu-toggle"), menu = $("menu");
  toggle.addEventListener("click", () => {
    const ouvert = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", ouvert);
    if (header.classList.contains("over-hero")) header.classList.toggle("scrolled", ouvert || window.scrollY > 40);
  });

  // Visuel d'accueil : une photo et un message par onglet
  const hero = $("hero");
  if (hero) {
    const slides = [...hero.querySelectorAll(".slide")], tabs = [...hero.querySelectorAll(".hero-tab")], photos = [...hero.querySelectorAll(".ph")];
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0, minuterie = null;
    const montrer = n => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle("active", k === i));
      photos.forEach((p, k) => p.classList.toggle("active", k === i));
      tabs.forEach((t, k) => t.setAttribute("aria-selected", k === i));
    };
    const arreter = () => { clearInterval(minuterie); minuterie = null; hero.classList.remove("auto"); };
    const lancer = () => {
      if (calme) return;
      arreter(); hero.classList.add("auto");
      minuterie = setInterval(() => montrer(i + 1), 7000);
    };
    tabs.forEach((t, k) => t.addEventListener("click", () => { montrer(k); arreter(); }));
    $("prev").addEventListener("click", () => { montrer(i - 1); arreter(); });
    $("next").addEventListener("click", () => { montrer(i + 1); arreter(); });
    hero.addEventListener("mouseenter", arreter);
    hero.addEventListener("mouseleave", lancer);
    hero.addEventListener("focusin", arreter);
    lancer();
  }

  // Page « Notre équipe » : fiches lues dans la base, sinon dans equipe.js
  const team = $("team");
  function afficherEquipe(liste) {
    team.replaceChildren();
    liste.forEach(m => {
      const fiche = document.createElement("article"); fiche.className = "member";
      const photo = document.createElement("div"); photo.className = "member-photo";
      if (m.photo) { const img = document.createElement("img"); img.src = /^https?:/.test(m.photo) ? m.photo : ROOT + m.photo; img.alt = m.nom || ""; img.loading = "lazy"; photo.append(img); }
      else photo.innerHTML = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="24" cy="18" r="8"/><path d="M8 42a16 16 0 0 1 32 0"/></svg>';
      const nom = document.createElement("h3"); nom.textContent = m.nom || TXT.toFill || "Nom à compléter";
      if (!m.nom) nom.className = "todo";
      const role = document.createElement("p"); role.textContent = (m.role && (m.role[LANG] || m.role.fr)) || "";
      fiche.append(photo, role, nom); team.append(fiche);
    });
  }
  if (team) {
    afficherEquipe(window.AR_EQUIPE || []);
    if (DB.actif) DB.lister("equipe", "select=*&order=ordre.asc").then(l => {
      if (l && l.length) afficherEquipe(l.map(r => ({ nom: r.nom, photo: r.photo, role: { fr: r.role_fr, en: r.role_en, zh: r.role_zh } })));
    }).catch(() => {});
  }

  // Formulaire de devis : enregistré dans la base ; à défaut, ouvre la messagerie
  const devis = $("devis");
  if (devis && DB.actif) DB.poserDefi(devis).catch(() => {});
  if (devis) devis.addEventListener("submit", async e => {
    e.preventDefault();
    const note = $("form-note"), d = new FormData(devis), bouton = devis.querySelector("button[type=submit]");
    note.style.color = "";
    if (DB.actif) {
      bouton.disabled = true; note.textContent = TXT.sending || "Envoi en cours…";
      try {
        await DB.rpc("envoyer_devis", Object.assign({ nom: d.get("nom"), societe: d.get("societe"), tel: d.get("tel"), service: d.get("service"), message: d.get("message"), langue: LANG }, DB.defi(devis)));
        devis.reset(); note.textContent = TXT.quoteSent || "Votre demande a bien été envoyée. Nous vous recontactons rapidement."; note.style.color = "#17924b";
      } catch (err) {
        note.textContent = /ANTIROBOT/.test(err.message) ? (TXT.errRobot || "Vérification anti-robot incorrecte.") : (TXT.sendError || "L'envoi a échoué. Réessayez dans un instant."); note.style.color = "#b81f17";
      }
      DB.poserDefi(devis).catch(() => {});   // une question ne sert qu'une fois
      bouton.disabled = false;
      return;
    }
    if (!CFG.email) { note.textContent = TXT.noEmail || "L'adresse e-mail de réception n'est pas encore configurée."; note.style.color = "#b81f17"; return; }
    const corps =
      "Nom : " + d.get("nom") + "\n" +
      "Société : " + (d.get("societe") || "—") + "\n" +
      "Téléphone : " + d.get("tel") + "\n" +
      "Service : " + d.get("service") + "\n\n" +
      d.get("message");
    location.href = "mailto:" + CFG.email + "?subject=" + encodeURIComponent((TXT.quoteSubject || "Demande de devis") + " — " + d.get("service")) + "&body=" + encodeURIComponent(corps);
  });
})();
