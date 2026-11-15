// Liaison avec la base de données Supabase (réglages dans config.js).
// Si supabaseUrl / supabaseKey sont vides, le site fonctionne sans base.
window.AR_DB = (function () {
  "use strict";
  const C = window.AR_CONFIG || {};
  const url = (C.supabaseUrl || "").replace(/\/+$/, ""), key = C.supabaseKey || "";
  const CLE = "ar-admin-session";
  let session = null;
  try { session = JSON.parse(localStorage.getItem(CLE)); } catch (e) {}
  const memoriser = () => { try { session ? localStorage.setItem(CLE, JSON.stringify(session)) : localStorage.removeItem(CLE); } catch (e) {} };

  async function lire(r) {
    const txt = await r.text(); let j = null;
    try { j = txt ? JSON.parse(txt) : null; } catch (e) {}
    if (!r.ok) throw new Error((j && (j.message || j.msg || j.error_description || j.error)) || r.statusText || "Erreur " + r.status);
    return j;
  }
  async function auth(grant, corps) {
    const r = await fetch(url + "/auth/v1/token?grant_type=" + grant, { method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify(corps) });
    session = await lire(r); memoriser(); return session;
  }
  async function req(chemin, opt, reessai) {
    opt = opt || {};
    const h = Object.assign({ apikey: key, "Content-Type": "application/json" }, opt.headers || {});
    if (session) h.Authorization = "Bearer " + session.access_token;
    const r = await fetch(url + chemin, Object.assign({}, opt, { headers: h }));
    if (r.status === 401 && session && reessai !== false) {
      try { await auth("refresh_token", { refresh_token: session.refresh_token }); }
      catch (e) {
        // Session expirée et non renouvelable : on l'oublie. Les pages publiques repartent sans session ;
        // une page qui exige un compte (administration, Mon compte) redemande la connexion.
        session = null; memoriser();
        if (opt.exigeSession) throw new Error("Session expirée : reconnectez-vous.");
      }
      return req(chemin, opt, false);
    }
    return lire(r);
  }
  const rest = "/rest/v1/";
  return {
    actif: !!(url && key),
    get connecte() { return !!session; },
    get email() { return session && session.user ? session.user.email : ""; },
    connexion: (email, password) => auth("password", { email, password }),
    deconnexion() { session = null; memoriser(); },
    get utilisateur() { return session ? session.user : null; },
    // Crée un compte. Renvoie true si la session est ouverte, false s'il faut d'abord confirmer l'e-mail.
    async inscription(email, password, infos) {
      const r = await fetch(url + "/auth/v1/signup", { method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify({ email, password, data: infos || {} }) });
      const j = await lire(r);
      if (j && j.access_token) { session = j; memoriser(); return true; }
      return false;
    },
    async changerMotDePasse(password, infos) {
      const u = await req("/auth/v1/user", { method: "PUT", body: JSON.stringify({ password, data: infos || {} }) });
      if (session && u && u.id) { session.user = u; memoriser(); }
    },
    // filtre : chaîne PostgREST, ex. "select=*&order=created_at.desc" ou "id=eq.abc"
    lister: (table, filtre) => req(rest + table + "?" + (filtre || "select=*")),
    ajouter: (table, ligne) => req(rest + table, { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(ligne) }),
    enregistrer: (table, lignes) => req(rest + table, { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(lignes) }),
    modifier: (table, filtre, champs) => req(rest + table + "?" + filtre, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify(champs) }),
    supprimer: (table, filtre) => req(rest + table + "?" + filtre, { method: "DELETE", headers: { Prefer: "return=minimal" } }),
    estAdmin: () => req(rest + "rpc/is_admin", { method: "POST", body: "{}" }),
    // Appelle une fonction de la base ; "envoi" est transmis dans le paramètre p
    rpc: (nom, envoi) => req(rest + "rpc/" + nom, { method: "POST", body: JSON.stringify(envoi === undefined ? {} : { p: envoi }) }),
    // Vérification anti-robot : demande une question au serveur et l'affiche dans le formulaire
    async poserDefi(form) {
      const d = await req(rest + "rpc/nouveau_defi", { method: "POST", body: "{}" });
      form.dataset.defiId = d.id;
      const q = form.querySelector("[data-defi-q]"); if (q) q.textContent = d.a + " + " + d.b;
      const c = form.querySelector("[name=defi_reponse]"); if (c) c.value = "";
    },
    // Champs anti-robot à joindre à l'envoi
    defi: form => ({ defi_id: form.dataset.defiId || "", defi_reponse: (form.querySelector("[name=defi_reponse]") || {}).value || "", site_web: (form.querySelector("[name=site_web]") || {}).value || "" })
  };
})();

// Mots de passe : règles communes (8 caractères, une majuscule, un caractère spécial) et bouton « œil »
window.AR_MDP = (function () {
  "use strict";
  const TESTS = [p => p.length >= 8, p => /[A-Z\u00C0-\u00DE]/.test(p), p => /[^A-Za-z0-9\u00C0-\u017F\s]/.test(p)];
  const OEIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const BARRE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.600 5.200A10 10 0 0 1 12 5c6.400 0 10 7 10 7a17 17 0 0 1-3.300 4.200M6.300 6.300A17 17 0 0 0 2 12s3.600 7 10 7a10 10 0 0 0 4.200-.9M9.900 9.900a3 3 0 0 0 4.200 4.200"/></svg>';
  return {
    valide: p => TESTS.every(t => t(p)),
    // Ajoute l'œil à chaque <span class="pw"><input type="password"></span>
    yeux(racine, libelles) {
      (racine || document).querySelectorAll(".pw").forEach(boite => {
        if (boite.querySelector(".eye")) return;
        const champ = boite.querySelector("input"), b = document.createElement("button");
        b.type = "button"; b.className = "eye"; b.innerHTML = OEIL; b.setAttribute("aria-label", libelles[0]); b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", () => {
          const visible = champ.type === "password";
          champ.type = visible ? "text" : "password"; b.innerHTML = visible ? BARRE : OEIL;
          b.setAttribute("aria-pressed", visible); b.setAttribute("aria-label", libelles[visible ? 1 : 0]);
        });
        boite.append(b);
      });
    },
    // Coche en direct les <li> d'une liste de règles (dans l'ordre : longueur, majuscule, caractère spécial)
    regles(liste, champ) {
      const items = [...liste.querySelectorAll("li")];
      champ.addEventListener("input", () => TESTS.forEach((t, k) => items[k] && items[k].classList.toggle("ok", t(champ.value))));
      champ.form.addEventListener("reset", () => items.forEach(li => li.classList.remove("ok")));
    }
  };
})();
