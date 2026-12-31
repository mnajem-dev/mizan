-- The Chinese Government Scholarship pays more at Master than at Licence, so one row can't show both.
-- Row 8 becomes Licence only, and row 10 is added for Master. Safe to run twice.
--
-- NOT CONFIRMED on an official page (see row 8 in 20261231120000), so both rows stay is_sample.
-- Usual published rates: 2,500 CNY a month for a bachelor's, 3,000 CNY for a master's.
-- 1 CNY = 0.15003 USD (Wise mid-market, 31 Dec 2026): 2,500 CNY = 375 USD, 3,000 CNY = 450 USD.

update public.scholarships
set name = 'Chinese Government Scholarship (Bachelor)',
    eligible_levels = '{licence}'
where id = 8;

insert into public.scholarships
  (id, name, provider, url, eligible_levels, eligible_fields, home_countries, study_country,
   amount, currency, frequency, deadline, last_checked, is_sample)
values
  (10, 'Chinese Government Scholarship (Master)', 'China Scholarship Council',
   'https://www.campuschina.org/content/details3_74776.html',
   '{master}', '{}', '{}', 'CN', 450, 'USD', 'monthly', null, null, true)
on conflict (id) do update set
  name = excluded.name, provider = excluded.provider, url = excluded.url,
  eligible_levels = excluded.eligible_levels, eligible_fields = excluded.eligible_fields,
  home_countries = excluded.home_countries, study_country = excluded.study_country,
  amount = excluded.amount, currency = excluded.currency, frequency = excluded.frequency,
  deadline = excluded.deadline, last_checked = excluded.last_checked, is_sample = excluded.is_sample;

-- Keep the identity counter past the fixed ids.
select setval(pg_get_serial_sequence('public.scholarships', 'id'), (select max(id) from public.scholarships));
