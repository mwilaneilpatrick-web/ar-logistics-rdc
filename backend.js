// Liaison avec la base de données Supabase (réglages dans config.js).
// Si supabaseUrl / supabaseKey sont vides, le site fonctionne sans base.
window.AR_DB = (function () {
  "use strict";
  const C = window.AR_CONFIG || {};
  const url = (C.supabaseUrl || "").replace(/\/+$/, ""), key = C.supabaseKey || "";
  const CLE = "ar-admin-session";
  let session = null;
  try { session = JSON.parse(sessionStorage.getItem(CLE)); } catch (e) {}
  const memoriser = () => { try { session ? sessionStorage.setItem(CLE, JSON.stringify(session)) : sessionStorage.removeItem(CLE); } catch (e) {} };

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
      try { await auth("refresh_token", { refresh_token: session.refresh_token }); } catch (e) { session = null; memoriser(); throw new Error("Session expirée : reconnectez-vous."); }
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
    estAdmin: () => req(rest + "rpc/is_admin", { method: "POST", body: "{}" })
  };
})();
