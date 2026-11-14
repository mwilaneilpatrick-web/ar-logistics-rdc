// ─────────────────────────────────────────────────────────────
//  CATALOGUE DE LA BOUTIQUE
//
//  ⚠ Les produits et les prix ci-dessous sont des EXEMPLES.
//    Remplacez-les par votre vrai catalogue avant la mise en ligne.
//
//  Pour ajouter un produit, copiez une ligne et modifiez :
//    id     : identifiant unique (sans espace)
//    nom    : nom affiché (français)
//    cat    : catégorie (crée automatiquement un filtre)
//    prix   : prix unitaire (nombre) — mettre null pour « Prix sur demande »
//    unite  : unité de vente (sac, barre, m², pièce…)
//    desc   : courte description (français)
//    image  : (facultatif) chemin d'une photo, ex. "assets/produits/ciment.jpg"
//
//  Traductions (facultatives) : nom_en, desc_en pour l'anglais, nom_zh, desc_zh
//  pour le chinois. Sans traduction, le texte français est affiché.
//  Les catégories et les unités se traduisent une fois, tout en bas du fichier.
// ─────────────────────────────────────────────────────────────
window.AR_PRODUITS = [
  { id: "ciment-425", cat: "Ciment & Béton", prix: 12, unite: "sac",
    nom: "Ciment 42.5 — sac 50 kg", desc: "Ciment pour béton, fondations et maçonnerie générale.",
    nom_en: "Cement 42.5 — 50 kg bag", desc_en: "Cement for concrete, foundations and general masonry.",
    nom_zh: "42.5 水泥 — 50 公斤/袋", desc_zh: "适用于混凝土、地基及一般砌筑。" },
  { id: "ciment-325", cat: "Ciment & Béton", prix: 10, unite: "sac",
    nom: "Ciment 32.5 — sac 50 kg", desc: "Ciment pour mortiers, enduits et travaux courants.",
    nom_en: "Cement 32.5 — 50 kg bag", desc_en: "Cement for mortar, rendering and everyday works.",
    nom_zh: "32.5 水泥 — 50 公斤/袋", desc_zh: "适用于砂浆、抹灰及日常施工。" },
  { id: "fer-12", cat: "Fer & Armatures", prix: 9, unite: "barre",
    nom: "Fer à béton 12 mm — barre 12 m", desc: "Barre haute adhérence pour armatures de béton armé.",
    nom_en: "Rebar 12 mm — 12 m bar", desc_en: "High-bond bar for reinforced-concrete reinforcement.",
    nom_zh: "12 毫米螺纹钢 — 12 米/根", desc_zh: "高粘结钢筋，用于钢筋混凝土配筋。" },
  { id: "fer-10", cat: "Fer & Armatures", prix: 7, unite: "barre",
    nom: "Fer à béton 10 mm — barre 12 m", desc: "Barre haute adhérence pour dalles, poteaux et chaînages.",
    nom_en: "Rebar 10 mm — 12 m bar", desc_en: "High-bond bar for slabs, columns and ring beams.",
    nom_zh: "10 毫米螺纹钢 — 12 米/根", desc_zh: "高粘结钢筋，用于楼板、立柱及圈梁。" },
  { id: "tole-bac-3m", cat: "Tôles & Toiture", prix: 18, unite: "feuille",
    nom: "Tôle bac aluzinc 3 m", desc: "Tôle nervurée pour couverture, résistante à la corrosion.",
    nom_en: "Aluzinc box-profile sheet 3 m", desc_en: "Ribbed roofing sheet, corrosion-resistant.",
    nom_zh: "镀铝锌压型板 3 米", desc_zh: "屋面用压型板，耐腐蚀。" },
  { id: "tole-ond-3m", cat: "Tôles & Toiture", prix: 14, unite: "feuille",
    nom: "Tôle ondulée galvanisée 3 m", desc: "Tôle ondulée classique pour toitures et clôtures.",
    nom_en: "Galvanised corrugated sheet 3 m", desc_en: "Classic corrugated sheet for roofs and fencing.",
    nom_zh: "镀锌瓦楞板 3 米", desc_zh: "经典瓦楞板，用于屋面和围挡。" },
  { id: "carrelage-60", cat: "Carrelage", prix: 14, unite: "m²",
    nom: "Carrelage sol 60×60", desc: "Grès cérame pour sols intérieurs, finition polie.",
    nom_en: "Floor tile 60×60", desc_en: "Porcelain stoneware for indoor floors, polished finish.",
    nom_zh: "地砖 60×60", desc_zh: "室内地面用瓷质砖，抛光面。" },
  { id: "peinture-20", cat: "Peinture", prix: 48, unite: "seau",
    nom: "Peinture acrylique 20 L", desc: "Peinture blanche mate pour murs et plafonds.",
    nom_en: "Acrylic paint 20 L", desc_en: "Matt white paint for walls and ceilings.",
    nom_zh: "丙烯酸涂料 20 升", desc_zh: "哑光白色涂料，用于墙面和天花板。" },
  { id: "wc-complet", cat: "Sanitaires", prix: 95, unite: "pièce",
    nom: "WC complet céramique", desc: "Cuvette, réservoir et abattant, prêt à poser.",
    nom_en: "Complete ceramic toilet", desc_en: "Bowl, cistern and seat, ready to install.",
    nom_zh: "陶瓷坐便器套装", desc_zh: "含便盆、水箱及盖板，可直接安装。" },
  { id: "lavabo-col", cat: "Sanitaires", prix: 60, unite: "pièce",
    nom: "Lavabo sur colonne", desc: "Lavabo en céramique blanche avec sa colonne.",
    nom_en: "Pedestal washbasin", desc_en: "White ceramic washbasin with pedestal.",
    nom_zh: "立柱式洗手盆", desc_zh: "白色陶瓷洗手盆，含立柱。" },
  { id: "perceuse-800", cat: "Outillage", prix: 75, unite: "pièce",
    nom: "Perceuse à percussion 800 W", desc: "Perceuse filaire pour béton, bois et métal.",
    nom_en: "Hammer drill 800 W", desc_en: "Corded drill for concrete, wood and metal.",
    nom_zh: "冲击钻 800 瓦", desc_zh: "有线电钻，适用于混凝土、木材和金属。" },
  { id: "brouette", cat: "Outillage", prix: 55, unite: "pièce",
    nom: "Brouette de chantier 90 L", desc: "Cuve acier renforcée, roue gonflable.",
    nom_en: "Site wheelbarrow 90 L", desc_en: "Reinforced steel tray, pneumatic wheel.",
    nom_zh: "工地手推车 90 升", desc_zh: "加固钢斗，充气轮胎。" },
  { id: "cable-25", cat: "Électricité & Luminaires", prix: 45, unite: "rouleau",
    nom: "Câble électrique 2,5 mm² — 100 m", desc: "Fil de cuivre isolé pour circuits de prises.",
    nom_en: "Electrical cable 2.5 mm² — 100 m", desc_en: "Insulated copper wire for socket circuits.",
    nom_zh: "电线 2.5 平方毫米 — 100 米", desc_zh: "绝缘铜线，用于插座回路。" },
  { id: "luminaire", cat: "Électricité & Luminaires", prix: null, unite: "pièce",
    nom: "Luminaire sur mesure", desc: "Luminaires fabriqués par nos ateliers selon votre projet.",
    nom_en: "Custom-made light fitting", desc_en: "Light fittings made in our workshops to suit your project.",
    nom_zh: "定制灯具", desc_zh: "由我们的车间根据您的项目定制。" }
];

// Traduction des catégories et des unités : [anglais, chinois]
window.AR_TRADUCTIONS = {
  "Ciment & Béton": ["Cement & Concrete", "水泥与混凝土"],
  "Fer & Armatures": ["Steel & Rebar", "钢材与钢筋"],
  "Tôles & Toiture": ["Sheets & Roofing", "板材与屋面"],
  "Carrelage": ["Tiles", "瓷砖"],
  "Peinture": ["Paint", "油漆"],
  "Sanitaires": ["Sanitary ware", "卫浴"],
  "Outillage": ["Tools", "工具"],
  "Électricité & Luminaires": ["Electrical & Lighting", "电气与灯具"],
  "sac": ["bag", "袋"],
  "barre": ["bar", "根"],
  "feuille": ["sheet", "张"],
  "m²": ["m²", "平方米"],
  "seau": ["bucket", "桶"],
  "pièce": ["unit", "件"],
  "rouleau": ["roll", "卷"]
};
