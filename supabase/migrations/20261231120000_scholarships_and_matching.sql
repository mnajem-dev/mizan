-- Mizan: the scholarship rows, and the function that matches them to a student.
-- Safe to run twice: fixed ids with "on conflict do update", and "create or replace".

-- 1. Matching ------------------------------------------------------------------

-- Returns the scholarships that fit one profile, soonest deadline first.
-- "security invoker" means row level security applies to the caller, so a student
-- can only match their own profile: anyone else's id finds no row and returns nothing.
create or replace function public.match_scholarships(profile_id uuid)
returns setof public.scholarships
language sql
stable
security invoker
set search_path = ''
as $$
  select s.*
  from public.profiles p
  join public.scholarships s
    -- An empty list means open to everyone.
    on (s.eligible_levels = '{}' or p.level = any (s.eligible_levels))
   and (s.eligible_fields = '{}' or p.field = any (s.eligible_fields))
   and (s.home_countries = '{}' or p.country_code = any (s.home_countries))
   -- No deadline means no single fixed date, so it still matches.
   and (s.deadline is null or s.deadline >= current_date)
  where p.id = match_scholarships.profile_id
  order by s.deadline nulls last, s.id;
$$;

revoke execute on function public.match_scholarships(uuid) from public, anon;
grant execute on function public.match_scholarships(uuid) to authenticated;

-- 2. Rows ----------------------------------------------------------------------

-- Mizan scholarships seed (9 programmes), researched 31 Dec 2026
--
-- Columns follow the live public.scholarships table (migration 20261228130000_create_tables).
-- That table has no source_note column, so each row's source and caveats are in the comment above it.
--
-- Conventions used here (match_scholarships should follow them):
--   eligible_fields = '{}'  -> open to every field
--   home_countries  = '{}'  -> open to every nationality; '{MR}' -> limited list that includes Mauritania
--   deadline is null        -> no single fixed date (set per programme or by the home ministry); show it, with "check the page"
--   study_country 'EU'      -> Erasmus Mundus runs across several European countries
--
-- Amounts are the monthly living allowance only (tuition, housing, flights are extra benefits, noted per row).
-- Amounts not paid in EUR or USD were converted to USD with these rates, all approximate:
--   1 TRY = 0.01929 USD (Wise mid-market, 31 Dec 2026)
--   1 MUR = 0.02139 USD (Wise mid-market, 31 Dec 2026)
--   1 CNY = 0.15003 USD (Wise mid-market, 31 Dec 2026)
--   1 MAD = 0.1022 USD  (Wise mid-market, 21 Oct 2026, latest copy found)
--
-- Rerunnable: fixed ids with "on conflict do update", so rows that users already saved in
-- saved_scholarships keep working (a delete-then-insert would fail on that foreign key).

insert into scholarships
  (id, name, provider, url, eligible_levels, eligible_fields, home_countries, study_country,
   amount, currency, frequency, deadline, last_checked, is_sample)
overriding system value
values
  -- 1. Türkiye Scholarships, Licence. Official page: stipend 6,500 TL/month for undergraduates, plus tuition,
  --    accommodation, health insurance, one-year Turkish course, flights. Applications "between 10 January and
  --    20 February, which is the application period every year". 6,500 TRY x 0.01929 = 125 USD.
  (1, 'Türkiye Scholarships (Bachelor)', 'Government of Türkiye (YTB)',
   'https://www.turkiyeburslari.gov.tr/fulltimeprograms',
   '{licence}', '{}', '{}', 'TR', 125, 'USD', 'monthly', '2027-02-20', '2026-12-31', false),

  -- 2. Türkiye Scholarships, Master. Same page: 9,500 TL/month for master's. 9,500 x 0.01929 = 183 USD.
  (2, 'Türkiye Scholarships (Master)', 'Government of Türkiye (YTB)',
   'https://www.turkiyeburslari.gov.tr/fulltimeprograms',
   '{master}', '{}', '{}', 'TR', 183, 'USD', 'monthly', '2027-02-20', '2026-12-31', false),

  -- 3. Erasmus Mundus Joint Masters. Official EU pages: EUR 1,400/month for up to 24 months, students
  --    "from all over the world"; apply to each programme directly, "in most cases between October and January".
  --    Deadline differs per programme, so left null.
  (3, 'Erasmus Mundus Joint Master scholarship', 'European Union (Erasmus+)',
   'https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters',
   '{master}', '{}', '{}', 'EU', 1400, 'EUR', 'monthly', null, '2026-12-31', false),

  -- 4. France Excellence Eiffel, Master. Campus France: EUR 1,200/month (from January 2026); tuition not covered;
  --    only French institutions apply on the student's behalf. Fields: sciences/engineering/digital/health,
  --    law, economics and management, humanities. Paris-Saclay page: master's applicants born after 31 Mar 1997.
  --    The 2027-28 call is already CLOSED (Paris-Saclay internal deadline was 26 Nov 2026). Next call ~autumn 2027.
  --    Deadline set to that closed date, so it stays hidden until the next call is entered here.
  (4, 'France Excellence Eiffel (Master)', 'French Ministry for Europe and Foreign Affairs (Campus France)',
   'https://www.campusfrance.org/en/the-france-excellence-eiffel-scholarship-program',
   '{master}', '{engineering,computing,sciences,health,law,business,humanities}', '{}', 'FR',
   1200, 'EUR', 'monthly', '2026-11-26', '2026-12-31', false),

  -- 5. DAAD EPOS (development-related postgraduate courses). DAAD page: EUR 934/month for graduates,
  --    needs at least two years' work experience after the bachelor's; apply to the course directly,
  --    deadline depends on the course. NOT CONFIRMED: the eligible-country list was not readable,
  --    so Mauritania's eligibility is unchecked -> is_sample.
  (5, 'DAAD EPOS development-related Master', 'DAAD (German Academic Exchange Service)',
   'https://www.daad.de/go/en/stipa50076777',
   '{master}', '{}', '{MR}', 'DE', 934, 'EUR', 'monthly', null, '2026-12-31', true),

  -- 6. Mauritius-Africa Scholarship Scheme 2027. Official call and guidelines: open to resident citizens of
  --    active African Union member states (Mauritania is one, though not named in the PDF); undergraduate
  --    degree and MPhil at a public university in Mauritius; tuition, return flight and MUR 16,500/month.
  --    Must go through the home country's nominating agency (max 15 candidates). Undergraduates under 26 on
  --    1 Jan 2028. Soft copies due 17 Mar 2027 (hard copies 31 Mar). 16,500 MUR x 0.02139 = 353 USD.
  (6, 'Mauritius-Africa Scholarship Scheme', 'Government of Mauritius (Ministry of Tertiary Education)',
   'https://tertiaryeducation.govmu.org/te/wp-content/uploads/2026/10/Call-for-Application-2027.pdf',
   '{licence,master}', '{}', '{MR}', 'MU', 353, 'USD', 'monthly', '2027-03-17', '2026-12-31', false),

  -- 7. Romanian State scholarships (MFA). Official Study in Romania FAQ: all non-EU citizens, bachelor, master,
  --    PhD; tuition, dorm place and a monthly allowance. NOT CONFIRMED: the monthly amount for bachelor/master
  --    is not on the official page (University of Bucharest page gives 85 EUR for PhD only). 65 EUR is the
  --    bachelor figure quoted by secondary sites. The 2027-28 call is not out yet; the last one ran
  --    16 Feb - 31 Mar 2026.
  (7, 'Romanian State scholarship for non-EU citizens', 'Romanian Ministry of Foreign Affairs',
   'https://scholarships.studyinromania.gov.ro/scholarship-faq',
   '{licence,master}', '{}', '{}', 'RO', 65, 'EUR', 'monthly', null, '2026-12-31', true),

  -- 8. Chinese Government Scholarship (CSC). NOT CONFIRMED: the official Campus China page and the embassy
  --    page could not be read. 2,500 CNY/month (bachelor) is the usual published rate; master's is 3,000 CNY
  --    (about 450 USD). Applications usually go through the Chinese embassy or the home ministry in early spring.
  --    2,500 x 0.15003 = 375 USD.
  (8, 'Chinese Government Scholarship', 'China Scholarship Council',
   'https://www.campuschina.org/content/details3_74776.html',
   '{licence,master}', '{}', '{}', 'CN', 375, 'USD', 'monthly', null, null, true),

  -- 9. Moroccan Government scholarship (AMCI). NOT CONFIRMED on an official page: AMCI's own site gives no
  --    amount or procedure. 750 MAD/month at any level is the figure on 9rayti.com; students apply through
  --    their own country's authorities (in Mauritania, the higher-education ministry), not to AMCI.
  --    750 x 0.1022 = 77 USD.
  (9, 'Moroccan Government scholarship (AMCI)', 'Moroccan Agency for International Cooperation (AMCI)',
   'https://www.amci.ma/cooperation-academique',
   '{licence,master}', '{}', '{MR}', 'MA', 77, 'USD', 'monthly', null, null, true)

on conflict (id) do update set
  name = excluded.name, provider = excluded.provider, url = excluded.url,
  eligible_levels = excluded.eligible_levels, eligible_fields = excluded.eligible_fields,
  home_countries = excluded.home_countries, study_country = excluded.study_country,
  amount = excluded.amount, currency = excluded.currency, frequency = excluded.frequency,
  deadline = excluded.deadline, last_checked = excluded.last_checked, is_sample = excluded.is_sample;

-- Keep the identity counter past the fixed ids, so rows added later from the app or SQL don't collide.
select setval(pg_get_serial_sequence('public.scholarships', 'id'), (select max(id) from public.scholarships));
