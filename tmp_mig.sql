-- New study destinations open to African students: Romania, Malaysia, South Korea
-- (one or two universities each, with official international fees), and Seychelles as a
-- tourism destination (visa-free entry). Idempotent: safe to run more than once.

-- 1. Countries -----------------------------------------------------------------------------

insert into public.countries (name, slug, region, flag_emoji, is_active, is_study_destination, is_tourism_destination,
  is_visa_destination, currency_code, currency_name, currency_symbol, study_languages, main_intakes,
  degree_duration_defaults, name_en, name_fr, name_ru, name_ar, name_tr)
select 'South Korea', 'south-korea', 'Asia', '🇰🇷', true, true, false, false, 'KRW', 'South Korean Won', '₩',
  array['Korean','English'], array['Spring','Fall'],
  '{"bachelor":4,"master":2,"phd":4,"undergraduate":4,"vocational":2}'::jsonb,
  'South Korea', 'Corée du Sud', 'Южная Корея', 'كوريا الجنوبية', 'Güney Kore'
where not exists (select 1 from public.countries where slug = 'south-korea' or name = 'South Korea');

update public.countries set
  preview_text = 'South Korea combines world-class universities, cutting-edge technology and a safe, modern way of life. Many programmes are taught in English, and generous scholarships reward students who learn Korean.',
  preview_text_en = 'South Korea combines world-class universities, cutting-edge technology and a safe, modern way of life. Many programmes are taught in English, and generous scholarships reward students who learn Korean.',
  preview_text_fr = 'La Corée du Sud allie universités de haut niveau, technologies de pointe et cadre de vie sûr et moderne. De nombreux programmes sont enseignés en anglais, et des bourses généreuses récompensent les étudiants qui apprennent le coréen.',
  preview_text_ru = 'Южная Корея сочетает университеты мирового уровня, передовые технологии и безопасную современную жизнь. Многие программы преподаются на английском, а изучающих корейский ждут щедрые стипендии.',
  preview_text_ar = 'تجمع كوريا الجنوبية بين جامعات عالمية المستوى وتكنولوجيا متقدمة وحياة آمنة وحديثة. تُدرَّس برامج كثيرة باللغة الإنجليزية، وتكافئ منح سخية الطلاب الذين يتعلمون الكورية.',
  preview_text_tr = 'Güney Kore, dünya çapında üniversiteleri, ileri teknolojiyi ve güvenli, modern bir yaşamı bir araya getirir. Birçok program İngilizce verilir ve Korece öğrenen öğrencilere cömert burslar sunulur.',
  visa_notes = 'International degree students need a D-2 student visa, issued on the basis of the university''s Certificate of Admission. Applicants generally show proof of funds, academic documents and a valid passport. Korean language students apply for a D-4 visa.',
  visa_notes_en = 'International degree students need a D-2 student visa, issued on the basis of the university''s Certificate of Admission. Applicants generally show proof of funds, academic documents and a valid passport. Korean language students apply for a D-4 visa.',
  visa_notes_fr = 'Les étudiants internationaux inscrits en diplôme ont besoin d''un visa étudiant D-2, délivré sur la base du certificat d''admission de l''université. Il faut en général justifier de ressources financières, fournir ses diplômes et un passeport valide. Les étudiants en langue coréenne demandent un visa D-4.',
  visa_notes_ru = 'Иностранным студентам, поступившим на программы с получением степени, нужна студенческая виза D-2, которая выдаётся на основании сертификата о зачислении. Обычно требуются подтверждение финансов, документы об образовании и действующий паспорт. Для изучения корейского языка оформляется виза D-4.',
  visa_notes_ar = 'يحتاج الطلاب الدوليون المسجلون في برامج الشهادات إلى تأشيرة طالب D-2 تصدر بناءً على شهادة القبول من الجامعة. يُطلب عادةً إثبات القدرة المالية والوثائق الدراسية وجواز سفر ساري المفعول. أما طلاب اللغة الكورية فيتقدمون لتأشيرة D-4.',
  visa_notes_tr = 'Diploma programına kayıtlı uluslararası öğrencilerin, üniversitenin kabul belgesine dayanarak verilen D-2 öğrenci vizesine ihtiyacı vardır. Genellikle mali yeterlilik kanıtı, eğitim belgeleri ve geçerli bir pasaport istenir. Korece dil öğrencileri D-4 vizesine başvurur.',
  living_summary = 'Living costs depend on the city: Seoul is the most expensive, while cities such as Daejeon or Busan are more affordable. Students with a D-2 visa may work part-time during their studies, within limits set by immigration rules.',
  living_summary_en = 'Living costs depend on the city: Seoul is the most expensive, while cities such as Daejeon or Busan are more affordable. Students with a D-2 visa may work part-time during their studies, within limits set by immigration rules.',
  living_summary_fr = 'Le coût de la vie dépend de la ville : Séoul est la plus chère, tandis que des villes comme Daejeon ou Busan sont plus abordables. Les étudiants titulaires d''un visa D-2 peuvent travailler à temps partiel pendant leurs études, dans les limites fixées par l''immigration.',
  living_summary_ru = 'Стоимость жизни зависит от города: Сеул самый дорогой, а такие города, как Тэджон или Пусан, доступнее. Студенты с визой D-2 могут подрабатывать во время учёбы в пределах, установленных иммиграционными правилами.',
  living_summary_ar = 'تختلف تكاليف المعيشة حسب المدينة: سيول هي الأغلى، بينما مدن مثل دايجون أو بوسان أقل تكلفة. يمكن لحاملي تأشيرة D-2 العمل بدوام جزئي أثناء الدراسة ضمن الحدود التي تحددها قواعد الهجرة.',
  living_summary_tr = 'Yaşam maliyeti şehre göre değişir: Seul en pahalısıdır; Daejeon veya Busan gibi şehirler daha uygundur. D-2 vizeli öğrenciler, göç kurallarının belirlediği sınırlar içinde okurken yarı zamanlı çalışabilir.',
  psw_summary = 'After graduation, international students can apply for a D-10 job-seeking visa to look for work in Korea, then switch to a work visa once hired.',
  psw_summary_en = 'After graduation, international students can apply for a D-10 job-seeking visa to look for work in Korea, then switch to a work visa once hired.',
  psw_summary_fr = 'Après le diplôme, les étudiants internationaux peuvent demander un visa D-10 de recherche d''emploi pour chercher du travail en Corée, puis passer à un visa de travail une fois embauchés.',
  psw_summary_ru = 'После окончания учёбы иностранные выпускники могут получить визу D-10 для поиска работы в Корее, а после трудоустройства перейти на рабочую визу.',
  psw_summary_ar = 'بعد التخرج، يمكن للطلاب الدوليين التقدم لتأشيرة البحث عن عمل D-10 للبحث عن وظيفة في كوريا، ثم التحول إلى تأشيرة عمل بعد التوظيف.',
  psw_summary_tr = 'Mezuniyetten sonra uluslararası öğrenciler Kore''de iş aramak için D-10 iş arama vizesine başvurabilir, işe alındıklarında çalışma vizesine geçebilir.'
where slug = 'south-korea';

update public.countries set
  currency_code = coalesce(currency_code, 'RON'), currency_name = coalesce(currency_name, 'Romanian Leu'), currency_symbol = coalesce(currency_symbol, 'lei'),
  preview_text = coalesce(preview_text, 'Romania offers EU-recognised degrees at some of the lowest tuition fees in Europe, with many programmes in English and French — especially medicine, dentistry and business.'),
  preview_text_en = coalesce(preview_text_en, 'Romania offers EU-recognised degrees at some of the lowest tuition fees in Europe, with many programmes in English and French — especially medicine, dentistry and business.'),
  preview_text_fr = coalesce(preview_text_fr, 'La Roumanie propose des diplômes reconnus dans l''Union européenne avec des frais de scolarité parmi les plus bas d''Europe, et de nombreux programmes en anglais et en français — notamment en médecine, dentaire et commerce.'),
  preview_text_ru = coalesce(preview_text_ru, 'Румыния предлагает дипломы, признанные в ЕС, при одной из самых низких стоимостей обучения в Европе; много программ на английском и французском — особенно медицина, стоматология и бизнес.'),
  preview_text_ar = coalesce(preview_text_ar, 'تقدم رومانيا شهادات معترفاً بها في الاتحاد الأوروبي برسوم دراسية من بين الأدنى في أوروبا، مع برامج كثيرة بالإنجليزية والفرنسية، خاصة في الطب وطب الأسنان وإدارة الأعمال.'),
  preview_text_tr = coalesce(preview_text_tr, 'Romanya, Avrupa''nın en düşük öğrenim ücretlerinden bazılarıyla AB''de tanınan diplomalar sunar; başta tıp, diş hekimliği ve işletme olmak üzere birçok program İngilizce ve Fransızca verilir.')
where slug = 'romania';

-- Seychelles: tourism only (no visa needed for any nationality).
update public.countries set
  flag_emoji = coalesce(flag_emoji, '🇸🇨'),
  currency_code = coalesce(currency_code, 'SCR'), currency_name = coalesce(currency_name, 'Seychellois Rupee'), currency_symbol = coalesce(currency_symbol, 'SR'),
  is_tourism_destination = true,
  preview_text = coalesce(preview_text, 'Turquoise lagoons, granite beaches and protected nature reserves: the Seychelles welcome visitors of every nationality without a visa.'),
  preview_text_en = coalesce(preview_text_en, 'Turquoise lagoons, granite beaches and protected nature reserves: the Seychelles welcome visitors of every nationality without a visa.'),
  preview_text_fr = coalesce(preview_text_fr, 'Lagons turquoise, plages de granit et réserves naturelles protégées : les Seychelles accueillent les visiteurs de toutes nationalités sans visa.'),
  preview_text_ru = coalesce(preview_text_ru, 'Бирюзовые лагуны, гранитные пляжи и заповедники: Сейшельские острова принимают туристов любой национальности без визы.'),
  preview_text_ar = coalesce(preview_text_ar, 'بحيرات فيروزية وشواطئ جرانيتية ومحميات طبيعية: تستقبل سيشل الزوار من جميع الجنسيات دون تأشيرة.'),
  preview_text_tr = coalesce(preview_text_tr, 'Turkuaz lagünler, granit plajlar ve koruma altındaki doğa alanları: Seyşeller her milletten ziyaretçiyi vizesiz ağırlar.'),
  visa_notes = coalesce(visa_notes, 'No visa is required, whatever your nationality. A Visitor''s Permit is issued on arrival (initially up to 3 months, extendable). Before travelling, apply online for the mandatory Travel Authorisation. At the border you may be asked for a passport valid for the whole stay, a return ticket, proof of accommodation and sufficient funds.'),
  visa_notes_en = coalesce(visa_notes_en, 'No visa is required, whatever your nationality. A Visitor''s Permit is issued on arrival (initially up to 3 months, extendable). Before travelling, apply online for the mandatory Travel Authorisation. At the border you may be asked for a passport valid for the whole stay, a return ticket, proof of accommodation and sufficient funds.'),
  visa_notes_fr = coalesce(visa_notes_fr, 'Aucun visa n''est exigé, quelle que soit votre nationalité. Un permis de visiteur est délivré à l''arrivée (jusqu''à 3 mois au départ, prolongeable). Avant le voyage, il faut demander en ligne l''autorisation de voyage obligatoire. À la frontière, on peut vous demander un passeport valide pour tout le séjour, un billet retour, une preuve d''hébergement et des moyens suffisants.'),
  visa_notes_ru = coalesce(visa_notes_ru, 'Виза не нужна, независимо от гражданства. Разрешение посетителя выдаётся по прибытии (сначала до 3 месяцев, с возможностью продления). Перед поездкой нужно оформить обязательное электронное разрешение на въезд. На границе могут попросить паспорт, действующий весь срок поездки, обратный билет, подтверждение проживания и достаточные средства.'),
  visa_notes_ar = coalesce(visa_notes_ar, 'لا تُشترط أي تأشيرة مهما كانت جنسيتك. يُمنح تصريح زائر عند الوصول (حتى 3 أشهر في البداية، قابل للتمديد). قبل السفر يجب طلب تصريح السفر الإلزامي عبر الإنترنت. قد يُطلب منك عند الحدود جواز سفر صالح طوال الإقامة وتذكرة عودة وإثبات سكن وأموال كافية.'),
  visa_notes_tr = coalesce(visa_notes_tr, 'Uyruğunuz ne olursa olsun vize gerekmez. Varışta bir Ziyaretçi İzni verilir (başlangıçta 3 aya kadar, uzatılabilir). Seyahatten önce zorunlu Seyahat İzni''ne çevrimiçi başvurmanız gerekir. Sınırda tüm kalış için geçerli pasaport, dönüş bileti, konaklama belgesi ve yeterli maddi imkân istenebilir.')
where slug = 'seychelles';

insert into public.visa_types (destination_country_id, name, service, description, description_en, description_fr, description_ru, description_ar, description_tr)
select c.id, v.name, v.service, v.en, v.en, v.fr, v.ru, v.ar, v.tr
from (values
  ('south-korea', 'D-2 Student Visa', 'study',
   'Student visa for degree programmes (bachelor, master, PhD) at a Korean university.',
   'Visa étudiant pour les programmes diplômants (licence, master, doctorat) dans une université coréenne.',
   'Студенческая виза для программ с получением степени (бакалавриат, магистратура, PhD) в корейском университете.',
   'تأشيرة طالب لبرامج الشهادات (بكالوريوس، ماجستير، دكتوراه) في جامعة كورية.',
   'Kore''deki bir üniversitede lisans, yüksek lisans ve doktora programları için öğrenci vizesi.'),
  ('seychelles', 'Visitor''s Permit (visa-free)', 'tourism',
   'No visa for any nationality: Visitor''s Permit on arrival, with an online Travel Authorisation before departure.',
   'Pas de visa, quelle que soit la nationalité : permis de visiteur à l''arrivée, avec une autorisation de voyage en ligne avant le départ.',
   'Без визы для всех национальностей: разрешение посетителя по прибытии и электронное разрешение на въезд до вылета.',
   'بدون تأشيرة لجميع الجنسيات: تصريح زائر عند الوصول مع تصريح سفر إلكتروني قبل المغادرة.',
   'Tüm uyruklar için vizesiz: varışta Ziyaretçi İzni, yola çıkmadan önce çevrimiçi Seyahat İzni.')
) as v(slug, name, service, en, fr, ru, ar, tr)
join public.countries c on c.slug = v.slug
where not exists (select 1 from public.visa_types t where t.destination_country_id = c.id and t.service = v.service and t.name = v.name);

-- 2. Universities --------------------------------------------------------------------------

insert into public.universities (name, slug, city, country_id, type, currency, website, is_active,
  description, description_en, description_fr, description_ru, description_ar, description_tr, data_source)
select s.name, s.slug, s.city, c.id, s.typ, s.cur, s.web, true, s.en, s.en, s.fr, s.ru, s.ar, s.tr, 'manual'
from (values
  ('Babeș-Bolyai University', 'babes-bolyai-university', 'Cluj-Napoca', 'romania', 'public', 'EUR', 'https://www.ubbcluj.ro',
   'The largest public university in Romania, in Cluj-Napoca. Its Faculty of Business teaches a bachelor and a master in English, with tuition for non-EU students among the most affordable in Europe.',
   'La plus grande université publique de Roumanie, à Cluj-Napoca. Sa faculté de commerce propose une licence et un master enseignés en anglais, avec des frais pour les étudiants hors UE parmi les plus abordables d''Europe.',
   'Крупнейший государственный университет Румынии в Клуж-Напоке. Факультет бизнеса предлагает бакалавриат и магистратуру на английском, а стоимость обучения для студентов не из ЕС одна из самых доступных в Европе.',
   'أكبر جامعة حكومية في رومانيا، في مدينة كلوج نابوكا. تقدم كلية إدارة الأعمال فيها برنامجي بكالوريوس وماجستير باللغة الإنجليزية، برسوم للطلاب من خارج الاتحاد الأوروبي من بين الأقل في أوروبا.',
   'Romanya''nın en büyük devlet üniversitesi, Cluj-Napoca''da. İşletme Fakültesi İngilizce bir lisans ve bir yüksek lisans programı sunar; AB dışı öğrenciler için ücretler Avrupa''nın en uygunları arasındadır.'),
  ('Carol Davila University of Medicine and Pharmacy', 'carol-davila-university-of-medicine-and-pharmacy', 'Bucharest', 'romania', 'public', 'EUR', 'https://umfcd.ro',
   'Romania''s leading public medical university, in Bucharest. It teaches Medicine and Dental Medicine in English and Pharmacy in French; degrees are recognised throughout the European Union.',
   'Première université publique de médecine de Roumanie, à Bucarest. Elle enseigne la médecine et la médecine dentaire en anglais, et la pharmacie en français ; ses diplômes sont reconnus dans toute l''Union européenne.',
   'Ведущий государственный медицинский университет Румынии в Бухаресте. Медицина и стоматология преподаются на английском, фармация — на французском; дипломы признаются во всём Европейском союзе.',
   'الجامعة الطبية الحكومية الرائدة في رومانيا، في بوخارست. تُدرِّس الطب وطب الأسنان بالإنجليزية والصيدلة بالفرنسية، وشهاداتها معترف بها في كامل الاتحاد الأوروبي.',
   'Romanya''nın önde gelen devlet tıp üniversitesi, Bükreş''te. Tıp ve Diş Hekimliği İngilizce, Eczacılık Fransızca verilir; diplomalar tüm Avrupa Birliği''nde tanınır.'),
  ('Taylor''s University', 'taylors-university', 'Subang Jaya', 'malaysia', 'private', 'MYR', 'https://university.taylors.edu.my',
   'A leading private university in Malaysia, near Kuala Lumpur, on a modern lakeside campus. Programmes are taught in English, with several intakes a year and a large international community.',
   'Une université privée de premier plan en Malaisie, près de Kuala Lumpur, sur un campus moderne au bord d''un lac. Les programmes sont enseignés en anglais, avec plusieurs rentrées par an et une grande communauté internationale.',
   'Один из ведущих частных университетов Малайзии рядом с Куала-Лумпуром, с современным кампусом у озера. Обучение на английском, несколько наборов в год и большое международное сообщество.',
   'جامعة خاصة رائدة في ماليزيا قرب كوالالمبور، بحرم جامعي حديث على ضفاف بحيرة. تُدرَّس البرامج بالإنجليزية، مع عدة مواعيد قبول في السنة ومجتمع دولي كبير.',
   'Malezya''nın önde gelen özel üniversitelerinden biri; Kuala Lumpur yakınında, göl kenarında modern bir kampüste. Programlar İngilizcedir, yılda birkaç kayıt dönemi ve geniş bir uluslararası topluluk vardır.'),
  ('Woosong University', 'woosong-university', 'Daejeon', 'south-korea', 'private', 'USD', 'https://english.wsu.ac.kr',
   'A private university in Daejeon, South Korea, with one of the country''s largest international student communities. Its SolBridge business school and Endicott College teach entirely in English; scholarships reward students with Korean language skills.',
   'Université privée à Daejeon (Corée du Sud), avec l''une des plus grandes communautés d''étudiants internationaux du pays. Son école de commerce SolBridge et son Endicott College enseignent entièrement en anglais ; des bourses récompensent les étudiants qui parlent coréen.',
   'Частный университет в Тэджоне (Южная Корея) с одним из крупнейших в стране сообществ иностранных студентов. Бизнес-школа SolBridge и Endicott College ведут обучение полностью на английском; знание корейского даёт право на стипендии.',
   'جامعة خاصة في دايجون (كوريا الجنوبية) تضم واحداً من أكبر مجتمعات الطلاب الدوليين في البلاد. تُدرِّس كلية SolBridge لإدارة الأعمال وكلية Endicott بالإنجليزية بالكامل، وتُمنح منح للطلاب الذين يتقنون الكورية.',
   'Daejeon''da (Güney Kore) özel bir üniversite; ülkenin en büyük uluslararası öğrenci topluluklarından birine sahiptir. SolBridge işletme okulu ve Endicott College tamamen İngilizce eğitim verir; Korece bilen öğrencilere burs sağlanır.')
) as s(name, slug, city, cslug, typ, cur, web, en, fr, ru, ar, tr)
join public.countries c on c.slug = s.cslug
where not exists (select 1 from public.universities u where u.slug = s.slug);

-- 3. Faculties -----------------------------------------------------------------------------

insert into public.faculties (university_id, name, name_en, name_fr, name_ru, name_ar, name_tr, data_source)
select u.id, f.en, f.en, f.fr, f.ru, f.ar, f.tr, 'manual'
from (values
  ('babes-bolyai-university', 'Faculty of Business', 'Faculté de commerce', 'Факультет бизнеса', 'كلية إدارة الأعمال', 'İşletme Fakültesi'),
  ('carol-davila-university-of-medicine-and-pharmacy', 'Faculty of Medicine', 'Faculté de médecine', 'Медицинский факультет', 'كلية الطب', 'Tıp Fakültesi'),
  ('carol-davila-university-of-medicine-and-pharmacy', 'Faculty of Dental Medicine', 'Faculté de médecine dentaire', 'Стоматологический факультет', 'كلية طب الأسنان', 'Diş Hekimliği Fakültesi'),
  ('carol-davila-university-of-medicine-and-pharmacy', 'Faculty of Pharmacy', 'Faculté de pharmacie', 'Фармацевтический факультет', 'كلية الصيدلة', 'Eczacılık Fakültesi'),
  ('taylors-university', 'Taylor''s Business School', 'École de commerce Taylor''s', 'Бизнес-школа Taylor''s', 'كلية تايلورز لإدارة الأعمال', 'Taylor''s İşletme Okulu'),
  ('taylors-university', 'School of Computer Science', 'École d''informatique', 'Школа компьютерных наук', 'كلية علوم الحاسوب', 'Bilgisayar Bilimleri Okulu'),
  ('woosong-university', 'SolBridge International School of Business', 'École internationale de commerce SolBridge', 'Международная бизнес-школа SolBridge', 'كلية SolBridge الدولية لإدارة الأعمال', 'SolBridge Uluslararası İşletme Okulu'),
  ('woosong-university', 'Endicott College of International Studies', 'Endicott College d''études internationales', 'Колледж международных исследований Endicott', 'كلية Endicott للدراسات الدولية', 'Endicott Uluslararası Çalışmalar Koleji')
) as f(uslug, en, fr, ru, ar, tr)
join public.universities u on u.slug = f.uslug
where not exists (select 1 from public.faculties x where x.university_id = u.id and x.name = f.en);

-- 4. Programmes ----------------------------------------------------------------------------

insert into public.departments (faculty_id, name, name_en, name_fr, degree_level, duration_years, languages,
  tuition_per_year, currency, scholarships_available, semesters, program_summary, program_summary_en, program_summary_fr,
  data_source, publish_status, data_status)
select f.id, p.en, p.en, p.fr, p.lvl, p.yrs, p.langs, p.fee, p.cur, p.schol, p.sem, p.sen, p.sen, p.sfr, 'manual', 'published', 'complete'
from (values
  ('babes-bolyai-university', 'Faculty of Business', 'Business Administration', 'Administration des affaires', 'undergraduate', 3, array['English'], 3375::numeric, 'EUR', false, array['Fall'],
   'Bachelor taught in English. Non-EU tuition: €3,375 per year.', 'Licence enseignée en anglais. Frais pour les étudiants hors UE : 3 375 € par an.'),
  ('babes-bolyai-university', 'Faculty of Business', 'Procurement and Supply Chain Management', 'Achats et gestion de la chaîne logistique', 'master', 2, array['English'], 3600, 'EUR', false, array['Fall'],
   'Professional dual master taught in English. Non-EU tuition: €3,600 per year.', 'Master professionnel en alternance, enseigné en anglais. Frais pour les étudiants hors UE : 3 600 € par an.'),
  ('carol-davila-university-of-medicine-and-pharmacy', 'Faculty of Medicine', 'Medicine (English programme)', 'Médecine (programme en anglais)', 'undergraduate', 6, array['English'], 10000, 'EUR', false, array['Fall'],
   'Six-year medical degree taught in English. Non-EU tuition: €10,000 per year.', 'Études de médecine en six ans, en anglais. Frais pour les étudiants hors UE : 10 000 € par an.'),
  ('carol-davila-university-of-medicine-and-pharmacy', 'Faculty of Dental Medicine', 'Dental Medicine (English programme)', 'Médecine dentaire (programme en anglais)', 'undergraduate', 6, array['English'], 10000, 'EUR', false, array['Fall'],
   'Six-year dental degree taught in English. Non-EU tuition: €10,000 per year.', 'Études de médecine dentaire en six ans, en anglais. Frais pour les étudiants hors UE : 10 000 € par an.'),
  ('carol-davila-university-of-medicine-and-pharmacy', 'Faculty of Pharmacy', 'Pharmacy (French programme)', 'Pharmacie (programme en français)', 'undergraduate', 5, array['French'], 8500, 'EUR', false, array['Fall'],
   'Five-year pharmacy degree taught in French. Non-EU tuition: €8,500 per year.', 'Études de pharmacie en cinq ans, en français. Frais pour les étudiants hors UE : 8 500 € par an.'),
  ('taylors-university', 'Taylor''s Business School', 'Bachelor of Business (Honours)', 'Licence en commerce (Honours)', 'undergraduate', 3, array['English'], 45400, 'MYR', false, array['Spring','Summer','Fall'],
   'Three-year bachelor with intakes in February, April and September. International tuition: RM 136,200 for the whole degree; RM 165,034 in total with fees and 6% service tax.',
   'Licence en trois ans, rentrées en février, avril et septembre. Frais internationaux : 136 200 RM pour tout le cursus ; 165 034 RM au total avec les frais annexes et la taxe de 6 %.'),
  ('taylors-university', 'School of Computer Science', 'Bachelor of Computer Science (Honours)', 'Licence en informatique (Honours)', 'undergraduate', 3, array['English'], 42592, 'MYR', false, array['Spring','Summer','Fall'],
   'Three-year bachelor. International tuition: RM 127,776 for the whole degree; RM 156,105 in total with fees and 6% service tax.',
   'Licence en trois ans. Frais internationaux : 127 776 RM pour tout le cursus ; 156 105 RM au total avec les frais annexes et la taxe de 6 %.'),
  ('taylors-university', 'Taylor''s Business School', 'Master of Business Administration (MBA)', 'Master en administration des affaires (MBA)', 'master', 1, array['English'], 58520, 'MYR', false, array['Spring','Summer'],
   'Full-time MBA in about one year. International tuition: RM 58,520; RM 76,753 in total with fees and 6% service tax.',
   'MBA à temps plein en un an environ. Frais internationaux : 58 520 RM ; 76 753 RM au total avec les frais annexes et la taxe de 6 %.'),
  ('woosong-university', 'SolBridge International School of Business', 'Business Administration (BBA)', 'Administration des affaires (BBA)', 'undergraduate', 4, array['English'], 10494, 'USD', true, array['Spring','Fall'],
   'Four-year BBA taught in English. Tuition: US$5,247 per semester; Korean-language scholarships available.',
   'BBA en quatre ans, en anglais. Frais : 5 247 $ par semestre ; bourses pour les étudiants qui parlent coréen.'),
  ('woosong-university', 'Endicott College of International Studies', 'AI & Big Data', 'Intelligence artificielle et big data', 'undergraduate', 4, array['English'], 7794, 'USD', true, array['Spring','Fall'],
   'Four-year bachelor taught in English. Tuition: US$3,897 per semester; Korean-language scholarships available.',
   'Licence en quatre ans, en anglais. Frais : 3 897 $ par semestre ; bourses pour les étudiants qui parlent coréen.'),
  ('woosong-university', 'Endicott College of International Studies', 'Global Hospitality', 'Hôtellerie internationale', 'undergraduate', 4, array['English'], 6792, 'USD', true, array['Spring','Fall'],
   'Four-year bachelor taught in English. Tuition: US$3,396 per semester; Korean-language scholarships available.',
   'Licence en quatre ans, en anglais. Frais : 3 396 $ par semestre ; bourses pour les étudiants qui parlent coréen.')
) as p(uslug, fac, en, fr, lvl, yrs, langs, fee, cur, schol, sem, sen, sfr)
join public.universities u on u.slug = p.uslug
join public.faculties f on f.university_id = u.id and f.name = p.fac
where not exists (select 1 from public.departments d where d.faculty_id = f.id and d.name = p.en);

-- 5. Official fees (used by the price displays and estimates) --------------------------------

insert into public.tuition_fee_sources (university_id, degree_level, faculty_type, fee_scope, tuition_per_year, total_program_fee,
  currency, academic_year, includes_notes, source_url, status, extraction_method)
select u.id, t.lvl, t.fac, 'per_year', t.fee, t.total, t.cur, t.yr, t.note, t.src, 'verified', 'Official website'
from (values
  ('babes-bolyai-university', 'undergraduate', 'General', 3375::numeric, 10125::numeric, 'EUR', '2025-2026',
   'Faculty of Business, foreign (non-EU) students: €3,375 per year for the bachelor (3 years).', 'https://tbs.ubbcluj.ro/?p=7120'),
  ('babes-bolyai-university', 'master', 'General', 3600, 7200, 'EUR', '2025-2026',
   'Faculty of Business, foreign (non-EU) students: €3,600 per year for the master (2 years).', 'https://tbs.ubbcluj.ro/?p=7120'),
  ('carol-davila-university-of-medicine-and-pharmacy', 'undergraduate', 'General', 10000, 60000, 'EUR', '2026-2027',
   'Non-EU students: Medicine (English) €10,000/year; Dental Medicine (English) €10,000/year; Pharmacy (French) €8,500/year.',
   'https://umfcd.ro/wp-content/uploads/2026/NORME_LEGALE/Taxe%20UMFCD%202026-2027.pdf'),
  ('carol-davila-university-of-medicine-and-pharmacy', 'undergraduate', 'Pharmacy', 8500, 42500, 'EUR', '2026-2027',
   'Pharmacy (French programme), non-EU students.', 'https://umfcd.ro/wp-content/uploads/2026/NORME_LEGALE/Taxe%20UMFCD%202026-2027.pdf'),
  ('taylors-university', 'undergraduate', 'General', 45400, 136200, 'MYR', '2027-2028',
   'Bachelor of Business, 2027 intakes: RM 136,200 tuition for 3 years (RM 165,034 with enrolment, visa, insurance, deposit and 6% service tax).',
   'https://university.taylors.edu.my/en/study/scholarships-and-financial-aid/fees-schedules.html'),
  ('taylors-university', 'undergraduate', 'Computer Science', 42592, 127776, 'MYR', '2027-2028',
   'Bachelor of Computer Science, 2027 intakes: RM 127,776 tuition for 3 years (RM 156,105 with fees and 6% service tax).',
   'https://university.taylors.edu.my/en/study/scholarships-and-financial-aid/fees-schedules.html'),
  ('taylors-university', 'master', 'General', 58520, 58520, 'MYR', '2027-2028',
   'Full-time MBA, 2027 intakes: RM 58,520 tuition (RM 76,753 with fees and 6% service tax).',
   'https://university.taylors.edu.my/en/study/scholarships-and-financial-aid/fees-schedules.html'),
  ('woosong-university', 'undergraduate', 'General', 7794, 31176, 'USD', '2026-2027',
   'Most majors US$3,897 per semester (e.g. AI & Big Data); hospitality and management majors US$3,396; SolBridge BBA US$5,247. Additional fees appear on the invoice.',
   'https://english.wsu.ac.kr/site/main_eng/images/Application%20Guide%20Booklets_en_2026_v2.pdf'),
  ('woosong-university', 'undergraduate', 'Business', 10494, 41976, 'USD', '2026-2027',
   'SolBridge International School of Business (BBA): US$5,247 per semester.',
   'https://english.wsu.ac.kr/site/main_eng/images/Application%20Guide%20Booklets_en_2026_v2.pdf')
) as t(uslug, lvl, fac, fee, total, cur, yr, note, src)
join public.universities u on u.slug = t.uslug
where not exists (select 1 from public.tuition_fee_sources x
  where x.university_id = u.id and x.degree_level = t.lvl and coalesce(x.faculty_type, '') = t.fac and x.academic_year = t.yr);
