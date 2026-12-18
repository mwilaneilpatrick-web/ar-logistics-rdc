-- FIU transfer partners get their own university pages (/university/<slug>),
-- linked from university_partner_institutions.partner_university_id.
-- Their page then offers two routes: direct admission, or via FIU.

alter table public.university_partner_institutions
  add column if not exists partner_university_id uuid references public.universities(id) on delete set null;

create index if not exists idx_upi_partner_university on public.university_partner_institutions(partner_university_id);

with src(pname, slug, city, ctry, typ, cur, website, d_fr, d_en, d_ru, d_ar, d_tr) as (values
 ('University of Hull', 'university-of-hull', 'Hull', 'United Kingdom', 'public', 'GBP', 'https://www.hull.ac.uk',
  'Université publique britannique fondée en 1927 à Kingston upon Hull (Angleterre). Elle est partenaire de Final International University : vous pouvez y entrer directement, ou commencer à Chypre du Nord chez FIU puis être transféré à Hull avec admission garantie.',
  'Public UK university founded in 1927 in Kingston upon Hull, England. A partner of Final International University: apply directly, or start in Northern Cyprus at FIU and transfer to Hull with guaranteed admission.',
  'Государственный британский университет, основанный в 1927 году в Кингстон-апон-Халле (Англия). Партнёр Final International University: поступайте напрямую или начните учёбу на Северном Кипре в FIU и переведитесь в Халл с гарантированным зачислением.',
  'جامعة بريطانية حكومية تأسست عام 1927 في كينغستون أبون هال (إنجلترا). شريكة لجامعة فاينال الدولية: يمكنك التسجيل مباشرة، أو البدء في شمال قبرص لدى FIU ثم الانتقال إلى هال بقبول مضمون.',
  '1927''de Kingston upon Hull''da (İngiltere) kurulan İngiliz devlet üniversitesi. Final International University''nin partneri: doğrudan başvurun ya da Kuzey Kıbrıs''ta FIU''da başlayıp garantili kabulle Hull''a geçiş yapın.'),
 ('Glasgow Caledonian University', 'glasgow-caledonian-university', 'Glasgow', 'United Kingdom', 'public', 'GBP', 'https://www.gcu.ac.uk',
  'Université publique écossaise située au centre de Glasgow. Partenaire de Final International University : entrée directe, ou parcours via FIU à Chypre du Nord puis transfert garanti à Glasgow.',
  'Public Scottish university in the centre of Glasgow. A partner of Final International University: apply directly, or study first at FIU in Northern Cyprus and transfer to Glasgow with guaranteed admission.',
  'Государственный шотландский университет в центре Глазго. Партнёр Final International University: прямое поступление или обучение сначала в FIU на Северном Кипре с гарантированным переводом в Глазго.',
  'جامعة اسكتلندية حكومية في وسط غلاسكو. شريكة لجامعة فاينال الدولية: تسجيل مباشر، أو الدراسة أولاً في FIU بشمال قبرص ثم الانتقال إلى غلاسكو بقبول مضمون.',
  'Glasgow merkezinde bir İskoç devlet üniversitesi. Final International University''nin partneri: doğrudan başvuru ya da önce Kuzey Kıbrıs''ta FIU''da okuyup garantili kabulle Glasgow''a geçiş.'),
 ('Ulster University', 'ulster-university', 'Belfast', 'United Kingdom', 'public', 'GBP', 'https://www.ulster.ac.uk',
  'Université publique d''Irlande du Nord (Royaume-Uni), avec des campus à Belfast, Coleraine et Derry~Londonderry. Partenaire de Final International University : entrée directe ou transfert garanti après des années à FIU.',
  'Public university in Northern Ireland (UK) with campuses in Belfast, Coleraine and Derry~Londonderry. A partner of Final International University: apply directly, or transfer with guaranteed admission after your years at FIU.',
  'Государственный университет Северной Ирландии (Великобритания) с кампусами в Белфасте, Колрейне и Дерри. Партнёр Final International University: прямое поступление или гарантированный перевод после учёбы в FIU.',
  'جامعة حكومية في أيرلندا الشمالية (المملكة المتحدة) لها فروع في بلفاست وكولرين وديري. شريكة لجامعة فاينال الدولية: تسجيل مباشر أو انتقال مضمون بعد سنوات الدراسة في FIU.',
  'Belfast, Coleraine ve Derry~Londonderry''de kampüsleri bulunan Kuzey İrlanda (Birleşik Krallık) devlet üniversitesi. Final International University''nin partneri: doğrudan başvuru ya da FIU''daki yıllarınızın ardından garantili geçiş.'),
 ('Steinbeis University', 'steinbeis-university', 'Berlin', 'Germany', 'private', 'EUR', null,
  'Université privée allemande basée à Berlin, orientée vers la pratique et les projets en entreprise. Partenaire de Final International University pour des masters : entrée directe ou parcours via FIU.',
  'Private German university based in Berlin, focused on practice and company projects. A partner of Final International University for master''s pathways: apply directly or go via FIU.',
  'Частный немецкий университет в Берлине, ориентированный на практику и проекты в компаниях. Партнёр Final International University по магистерским программам: прямое поступление или через FIU.',
  'جامعة ألمانية خاصة مقرها برلين، تركّز على التطبيق العملي والمشاريع في الشركات. شريكة لجامعة فاينال الدولية في برامج الماجستير: تسجيل مباشر أو عبر FIU.',
  'Berlin merkezli, uygulama ve şirket projelerine odaklı özel bir Alman üniversitesi. Yüksek lisans programlarında Final International University''nin partneri: doğrudan başvuru ya da FIU üzerinden.'),
 ('University of South Florida', 'university-of-south-florida', 'Tampa', 'United States', 'public', 'USD', 'https://www.usf.edu',
  'Grande université publique de recherche située à Tampa, en Floride (États-Unis). Partenaire de Final International University : entrée directe, ou parcours via FIU avec transfert garanti.',
  'Large public research university in Tampa, Florida (USA). A partner of Final International University: apply directly, or go via FIU with guaranteed transfer.',
  'Крупный государственный исследовательский университет в Тампе, Флорида (США). Партнёр Final International University: прямое поступление или через FIU с гарантированным переводом.',
  'جامعة بحثية حكومية كبيرة في تامبا بولاية فلوريدا (الولايات المتحدة). شريكة لجامعة فاينال الدولية: تسجيل مباشر أو عبر FIU مع انتقال مضمون.',
  'Tampa, Florida''da (ABD) büyük bir devlet araştırma üniversitesi. Final International University''nin partneri: doğrudan başvuru ya da garantili geçişle FIU üzerinden.'),
 ('Virscend University', 'virscend-university', 'Irvine', 'United States', 'private', 'USD', null,
  'Université privée située à Irvine, en Californie (États-Unis). Partenaire de Final International University : entrée directe, ou parcours via FIU à Chypre du Nord puis transfert garanti en Californie.',
  'Private university in Irvine, California (USA). A partner of Final International University: apply directly, or start at FIU in Northern Cyprus and transfer to California with guaranteed admission.',
  'Частный университет в Ирвайне, Калифорния (США). Партнёр Final International University: прямое поступление или начало учёбы в FIU на Северном Кипре с гарантированным переводом в Калифорнию.',
  'جامعة خاصة في إرفاين بولاية كاليفورنيا (الولايات المتحدة). شريكة لجامعة فاينال الدولية: تسجيل مباشر، أو البدء في FIU بشمال قبرص ثم الانتقال إلى كاليفورنيا بقبول مضمون.',
  'Irvine, Kaliforniya''da (ABD) özel bir üniversite. Final International University''nin partneri: doğrudan başvuru ya da Kuzey Kıbrıs''ta FIU''da başlayıp garantili kabulle Kaliforniya''ya geçiş.')
)
insert into public.universities (name, slug, city, country_id, type, currency, website, is_active,
    description, description_fr, description_en, description_ru, description_ar, description_tr)
  select s.pname, s.slug, s.city, c.id, s.typ, s.cur, s.website, true,
    s.d_en, s.d_fr, s.d_en, s.d_ru, s.d_ar, s.d_tr
  from src s join public.countries c on c.name = s.ctry
  where not exists (select 1 from public.universities u where u.slug = s.slug);

update public.university_partner_institutions p
   set partner_university_id = u.id
  from public.universities u
 where p.partner_university_id is null
   and p.university_id = 'f14dab07-4ef9-480c-ad2c-0dd95413afca'
   and u.name = p.name
   and u.slug in ('university-of-hull','glasgow-caledonian-university','ulster-university',
                  'steinbeis-university','university-of-south-florida','virscend-university');
