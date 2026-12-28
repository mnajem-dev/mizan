-- Nouakchott cost template (sample data, approximate)
-- Source: combien-coute.net, Nouakchott cost of living page, prices read 28 Dec 2026.
-- Crowdsourced prices; some lean toward expat prices. Shown in the app as "Sample data".
-- Living with family: the app sets rent, utilities and groceries to 0 (lunch_out stays).

delete from cost_templates where country_code = 'MR' and city = 'Nouakchott' and is_sample = true;

insert into cost_templates (country_code, city, category, monthly_amount, source_note, last_checked, is_sample) values
  ('MR', 'Nouakchott', 'rent',       7162, 'One-bedroom outside the centre, combien-coute.net, approximate', '2026-12-28', true),
  ('MR', 'Nouakchott', 'utilities',  5249, 'Electricity, water and charges, combien-coute.net, approximate', '2026-12-28', true),
  ('MR', 'Nouakchott', 'transport',   889, 'Monthly bus pass, combien-coute.net, approximate', '2026-12-28', true),
  ('MR', 'Nouakchott', 'groceries',  7000, 'Estimate from 160 EUR a month at about 44 MRU per EUR, combien-coute.net, approximate', '2026-12-28', true),
  ('MR', 'Nouakchott', 'lunch_out',  2250, 'Cheap lunch 102 MRU x 22 school days, combien-coute.net, approximate', '2026-12-28', true),
  ('MR', 'Nouakchott', 'phone',       991, 'Mobile plan, combien-coute.net, approximate', '2026-12-28', true);
  -- Add your own numbers before seeding:
  -- ('MR', 'Nouakchott', 'books',   <your monthly figure>, 'Own estimate, Supnum student', '2026-12-28', true),
  -- Fees are yearly, so enter them on the budget screen as a yearly item rather than here.
