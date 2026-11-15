// ─────────────────────────────────────────────────────────────
//  COORDONNÉES DE LA SOCIÉTÉ — à compléter une seule fois ici.
//  Elles s'affichent sur le site et reçoivent les commandes.
// ─────────────────────────────────────────────────────────────
window.AR_CONFIG = {
  // Numéro affiché sur le site, ex. "+243 99 000 0000"
  telephone: "+243 976 700 076",

  // Numéro WhatsApp qui reçoit les commandes : chiffres seulement,
  // avec l'indicatif pays, sans "+" ni espaces. Ex. "243990000000"
  whatsapp: "",

  // Adresse e-mail qui reçoit les demandes de devis et les commandes
  email: "deborahamourub@gmail.com",

  // Base de données Supabase : enregistre les commandes et les devis,
  // et fournit le catalogue et l'équipe gérés depuis admin.html.
  // (La clé « publishable » est publique : elle peut figurer dans le site.)
  supabaseUrl: "https://nilbpwpkdekpflklnrbp.supabase.co",
  supabaseKey: "sb_publishable_nlG6XaftGcsR_QWP48mTVw_8de41Gz4",

  // Devise des prix de la boutique
  devise: "USD",

  // true = affiche le bandeau « prix indicatifs » dans la boutique
  prixIndicatifs: true
};
