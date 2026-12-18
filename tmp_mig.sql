-- University of Nyíregyháza (Hungary): English-taught degree programmes with official 2027/2028 fees,
-- plus the missing Hungary country texts. Idempotent.

update public.countries set
  currency_code = coalesce(currency_code, 'HUF'), currency_name = coalesce(currency_name, 'Hungarian Forint'), currency_symbol = coalesce(currency_symbol, 'Ft'),
  preview_text = coalesce(preview_text, 'Hungary offers EU-recognised degrees taught in English at affordable fees, in a safe country at the heart of Europe. The government''s Stipendium Hungaricum programme offers full scholarships to students from many African countries.'),
  preview_text_en = coalesce(preview_text_en, 'Hungary offers EU-recognised degrees taught in English at affordable fees, in a safe country at the heart of Europe. The government''s Stipendium Hungaricum programme offers full scholarships to students from many African countries.'),
  preview_text_fr = coalesce(preview_text_fr, 'La Hongrie propose des diplômes reconnus dans l''Union européenne, enseignés en anglais à des tarifs abordables, dans un pays sûr au cœur de l''Europe. Le programme gouvernemental Stipendium Hungaricum offre des bourses complètes aux étudiants de nombreux pays africains.'),
  preview_text_ru = coalesce(preview_text_ru, 'Венгрия предлагает признанные в ЕС дипломы на английском языке по доступной цене, в безопасной стране в центре Европы. Государственная программа Stipendium Hungaricum предоставляет полные стипендии студентам из многих стран Африки.'),
  preview_text_ar = coalesce(preview_text_ar, 'تقدم المجر شهادات معترفاً بها في الاتحاد الأوروبي تُدرَّس بالإنجليزية برسوم معقولة، في بلد آمن في قلب أوروبا. ويقدم البرنامج الحكومي Stipendium Hungaricum منحاً كاملة لطلاب من دول أفريقية عديدة.'),
  preview_text_tr = coalesce(preview_text_tr, 'Macaristan, Avrupa''nın kalbinde güvenli bir ülkede, uygun ücretlerle İngilizce verilen ve AB''de tanınan diplomalar sunar. Hükümetin Stipendium Hungaricum programı birçok Afrika ülkesinden öğrencilere tam burs sağlar.'),
  visa_notes = coalesce(visa_notes, 'Non-EU students need a residence permit for study purposes. The application is based on the university''s letter of acceptance and usually requires proof of paid tuition, accommodation, sufficient funds and health insurance.'),
  visa_notes_en = coalesce(visa_notes_en, 'Non-EU students need a residence permit for study purposes. The application is based on the university''s letter of acceptance and usually requires proof of paid tuition, accommodation, sufficient funds and health insurance.'),
  visa_notes_fr = coalesce(visa_notes_fr, 'Les étudiants hors Union européenne ont besoin d''un titre de séjour pour études. La demande se fait avec la lettre d''admission de l''université et exige en général la preuve du paiement des frais, d''un logement, de moyens suffisants et d''une assurance maladie.'),
  visa_notes_ru = coalesce(visa_notes_ru, 'Студентам не из ЕС нужен вид на жительство для учёбы. Заявление подаётся на основании письма о зачислении и обычно требует подтверждения оплаты обучения, жилья, достаточных средств и медицинской страховки.'),
  visa_notes_ar = coalesce(visa_notes_ar, 'يحتاج الطلاب من خارج الاتحاد الأوروبي إلى تصريح إقامة لأغراض الدراسة. يُقدَّم الطلب بناءً على خطاب القبول من الجامعة، ويتطلب عادةً إثبات دفع الرسوم والسكن والقدرة المالية والتأمين الصحي.'),
  visa_notes_tr = coalesce(visa_notes_tr, 'AB dışından öğrencilerin öğrenim amaçlı oturma iznine ihtiyacı vardır. Başvuru üniversitenin kabul mektubuyla yapılır ve genellikle ödenmiş öğrenim ücreti, konaklama, yeterli maddi imkân ve sağlık sigortası kanıtı istenir.')
where slug = 'hungary';

insert into public.universities (name, slug, city, country_id, type, currency, website, is_active,
  description, description_en, description_fr, description_ru, description_ar, description_tr, data_source)
select 'University of Nyíregyháza', 'university-of-nyiregyhaza', 'Nyíregyháza', c.id, 'public', 'EUR', 'https://english.nye.hu/en', true,
  'Public university in north-eastern Hungary, in the city of Nyíregyháza. It offers 18 degree programmes in English, from computer science and engineering to business, tourism and professional pilot training, with some of the most affordable fees in the European Union.',
  'Public university in north-eastern Hungary, in the city of Nyíregyháza. It offers 18 degree programmes in English, from computer science and engineering to business, tourism and professional pilot training, with some of the most affordable fees in the European Union.',
  'Université publique du nord-est de la Hongrie, à Nyíregyháza. Elle propose 18 programmes diplômants en anglais, de l''informatique et l''ingénierie au commerce, au tourisme et à la formation de pilote professionnel, avec des frais parmi les plus abordables de l''Union européenne.',
  'Государственный университет на северо-востоке Венгрии, в городе Ньиредьхаза. Предлагает 18 программ на английском языке — от информатики и инженерии до бизнеса, туризма и подготовки профессиональных пилотов — по одной из самых доступных цен в Европейском союзе.',
  'جامعة حكومية في شمال شرق المجر، في مدينة نيرجهازا. تقدم 18 برنامجاً دراسياً بالإنجليزية، من علوم الحاسوب والهندسة إلى إدارة الأعمال والسياحة وتدريب الطيارين المحترفين، برسوم من بين الأقل في الاتحاد الأوروبي.',
  'Macaristan''ın kuzeydoğusunda, Nyíregyháza şehrinde bir devlet üniversitesi. Bilgisayar bilimleri ve mühendislikten işletme, turizm ve profesyonel pilotluk eğitimine kadar 18 İngilizce lisans ve yüksek lisans programı sunar; ücretleri Avrupa Birliği''nin en uygunları arasındadır.',
  'manual'
from public.countries c where c.slug = 'hungary'
  and not exists (select 1 from public.universities u where u.slug = 'university-of-nyiregyhaza');

insert into public.faculties (university_id, name, name_en, name_fr, name_ru, name_ar, name_tr, data_source)
select u.id, 'English-taught programmes', 'English-taught programmes', 'Programmes enseignés en anglais',
  'Программы на английском языке', 'برامج تُدرَّس بالإنجليزية', 'İngilizce programlar', 'manual'
from public.universities u where u.slug = 'university-of-nyiregyhaza'
  and not exists (select 1 from public.faculties f where f.university_id = u.id and f.name = 'English-taught programmes');

insert into public.departments (faculty_id, name, name_en, name_fr, degree_level, duration_years, languages,
  tuition_per_year, currency, scholarships_available, semesters, program_summary, program_summary_en, program_summary_fr,
  data_source, publish_status, data_status)
select f.id, p.en, p.en, p.fr, p.lvl, p.yrs, array['English'], p.fee, 'EUR', true, array['Fall'], p.sen, p.sen, p.sfr,
  'manual', 'published', 'complete'
from (values
  ('Agricultural Engineering BSc', 'Ingénierie agricole (BSc)', 'undergraduate', 4, 4900, 'BSc taught in English, 7 semesters (3.5 years). Non-EU tuition: €2,450 per semester.', 'BSc enseigné en anglais, 7 semestres (3,5 ans). Frais hors UE : 2 450 € par semestre.'),
  ('Biology BSc', 'Biologie (BSc)', 'undergraduate', 3, 4900, 'BSc taught in English, 6 semesters (3 years). Non-EU tuition: €2,450 per semester.', 'BSc enseigné en anglais, 6 semestres (3 ans). Frais hors UE : 2 450 € par semestre.'),
  ('Business Administration and Management BSc', 'Administration et gestion des entreprises (BSc)', 'undergraduate', 4, 4900, 'BSc taught in English, 7 semesters (3.5 years). Non-EU tuition: €2,450 per semester.', 'BSc enseigné en anglais, 7 semestres (3,5 ans). Frais hors UE : 2 450 € par semestre.'),
  ('Chemistry BSc', 'Chimie (BSc)', 'undergraduate', 3, 4900, 'BSc taught in English, 6 semesters (3 years). Non-EU tuition: €2,450 per semester.', 'BSc enseigné en anglais, 6 semestres (3 ans). Frais hors UE : 2 450 € par semestre.'),
  ('Computer Science BSc', 'Informatique (BSc)', 'undergraduate', 3, 4900, 'BSc taught in English, 6 semesters (3 years). Non-EU tuition: €2,450 per semester.', 'BSc enseigné en anglais, 6 semestres (3 ans). Frais hors UE : 2 450 € par semestre.'),
  ('Computer Science Engineering BSc', 'Génie informatique (BSc)', 'undergraduate', 4, 4900, 'BSc taught in English, 7 semesters (3.5 years). Non-EU tuition: €2,450 per semester.', 'BSc enseigné en anglais, 7 semestres (3,5 ans). Frais hors UE : 2 450 € par semestre.'),
  ('English and American Studies BA', 'Études anglaises et américaines (BA)', 'undergraduate', 3, 4900, 'BA taught in English, 6 semesters (3 years). Non-EU tuition: €2,450 per semester.', 'BA enseigné en anglais, 6 semestres (3 ans). Frais hors UE : 2 450 € par semestre.'),
  ('Geography BSc', 'Géographie (BSc)', 'undergraduate', 3, 4900, 'BSc taught in English, 6 semesters (3 years). Non-EU tuition: €2,450 per semester.', 'BSc enseigné en anglais, 6 semestres (3 ans). Frais hors UE : 2 450 € par semestre.'),
  ('Mechanical Engineering BSc', 'Génie mécanique (BSc)', 'undergraduate', 4, 4900, 'BSc taught in English, 7 semesters (3.5 years). Non-EU tuition: €2,450 per semester.', 'BSc enseigné en anglais, 7 semestres (3,5 ans). Frais hors UE : 2 450 € par semestre.'),
  ('Physical Training (Basketball specialization) BA', 'Éducation physique (spécialité basketball) (BA)', 'undergraduate', 3, 4900, 'BA taught in English, 6 semesters (3 years). Non-EU tuition: €2,450 per semester.', 'BA enseigné en anglais, 6 semestres (3 ans). Frais hors UE : 2 450 € par semestre.'),
  ('Professional Pilot BSc', 'Pilote professionnel (BSc)', 'undergraduate', 4, 27800, 'BSc taught in English, 7 semesters (3.5 years). Non-EU tuition: €13,900 per semester.', 'BSc enseigné en anglais, 7 semestres (3,5 ans). Frais hors UE : 13 900 € par semestre.'),
  ('Sports Management BSc', 'Management du sport (BSc)', 'undergraduate', 3, 4900, 'BSc taught in English, 6 semesters (3 years). Non-EU tuition: €2,450 per semester.', 'BSc enseigné en anglais, 6 semestres (3 ans). Frais hors UE : 2 450 € par semestre.'),
  ('Tourism and Catering BSc', 'Tourisme et restauration (BSc)', 'undergraduate', 4, 4900, 'BSc taught in English, 8 semesters (4 years). Non-EU tuition: €2,450 per semester.', 'BSc enseigné en anglais, 8 semestres (4 ans). Frais hors UE : 2 450 € par semestre.'),
  ('Vehicle Engineering BSc', 'Ingénierie automobile (BSc)', 'undergraduate', 4, 4900, 'BSc taught in English, 7 semesters (3.5 years). Non-EU tuition: €2,450 per semester.', 'BSc enseigné en anglais, 7 semestres (3,5 ans). Frais hors UE : 2 450 € par semestre.'),
  ('Visual Representation BA', 'Représentation visuelle (BA)', 'undergraduate', 3, 4900, 'BA taught in English, 6 semesters (3 years). Non-EU tuition: €2,450 per semester.', 'BA enseigné en anglais, 6 semestres (3 ans). Frais hors UE : 2 450 € par semestre.'),
  ('Environmental Science MSc', 'Sciences de l''environnement (MSc)', 'master', 2, 4900, 'MSc taught in English, 4 semesters (2 years). Non-EU tuition: €2,450 per semester.', 'MSc enseigné en anglais, 4 semestres (2 ans). Frais hors UE : 2 450 € par semestre.'),
  ('Social Pedagogy MA', 'Pédagogie sociale (MA)', 'master', 2, 4900, 'MA taught in English, 4 semesters (2 years). Non-EU tuition: €2,450 per semester.', 'MA enseigné en anglais, 4 semestres (2 ans). Frais hors UE : 2 450 € par semestre.'),
  ('Adult Education (Andragogy) MA', 'Formation des adultes (andragogie) (MA)', 'master', 2, 4900, 'MA taught in English, 4 semesters (2 years). Non-EU tuition: €2,450 per semester.', 'MA enseigné en anglais, 4 semestres (2 ans). Frais hors UE : 2 450 € par semestre.')
) as p(en, fr, lvl, yrs, fee, sen, sfr)
join public.universities u on u.slug = 'university-of-nyiregyhaza'
join public.faculties f on f.university_id = u.id and f.name = 'English-taught programmes'
where not exists (select 1 from public.departments d where d.faculty_id = f.id and d.name = p.en);

insert into public.tuition_fee_sources (university_id, degree_level, faculty_type, fee_scope, tuition_per_year, total_program_fee,
  currency, academic_year, includes_notes, source_url, status, extraction_method)
select u.id, t.lvl, t.fac, 'per_year', t.fee, null, 'EUR', '2027-2028', t.note,
  'https://english.nye.hu/en/node/319', 'verified', 'Official website'
from (values
  ('undergraduate', 'General', 4900::numeric, 'Non-EU applicants: €2,450 per semester for all English-taught bachelor programmes (6–8 semesters). The first two semesters are paid in advance after the Conditional Letter of Acceptance.'),
  ('undergraduate', 'Professional Pilot', 27800, 'Professional Pilot BSc (7 semesters), non-EU applicants: €13,900 per semester.'),
  ('master', 'General', 4900, 'Non-EU applicants: €2,450 per semester for the English-taught master programmes (4 semesters).')
) as t(lvl, fac, fee, note)
join public.universities u on u.slug = 'university-of-nyiregyhaza'
where not exists (select 1 from public.tuition_fee_sources x
  where x.university_id = u.id and x.degree_level = t.lvl and coalesce(x.faculty_type, '') = t.fac and x.academic_year = '2027-2028');
