-- "Try the demo": each visitor gets their own throwaway account (Supabase anonymous sign-in),
-- filled in here the moment it is created, so the app never sees a half-ready demo.
-- Needs "Allow anonymous sign-ins" switched on in the Supabase dashboard. Safe to run twice.

-- Fills one demo account with a sample student. The income, books and fees are made-up examples.
create or replace function public.fill_demo_account(demo_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  demo_budget uuid;
begin
  update public.profiles
  set city = 'Nouakchott', institution = 'SupNum', level = 'licence', year = 2,
      field = 'computing', living_situation = 'renting'
  where id = demo_user;

  -- The academic year we are in: from August on, the one starting this October.
  insert into public.budgets (user_id, start_month, months)
  values (
    demo_user,
    make_date(extract(year from current_date)::int - (extract(month from current_date) < 8)::int, 10, 1),
    9
  )
  returning id into demo_budget;

  -- City prices, read from the same template as every other new budget.
  insert into public.budget_items (budget_id, kind, category, label, amount)
  select demo_budget, 'cost', t.category, names.label, t.monthly_amount
  from public.cost_templates t
  join (values
    ('rent', 'Rent'), ('utilities', 'Electricity and water'), ('transport', 'Transport'),
    ('groceries', 'Groceries'), ('lunch_out', 'Lunch out'), ('phone', 'Phone')
  ) as names (category, label) on names.category = t.category
  where t.country_code = 'MR' and t.city = 'Nouakchott'
  order by t.id;

  insert into public.budget_items (budget_id, kind, category, label, amount, frequency) values
    (demo_budget, 'cost', 'books', 'Books and supplies', 500, 'monthly'),
    (demo_budget, 'cost', 'fees', 'University fees', 9000, 'yearly'),
    (demo_budget, 'income', 'family', 'Family support', 15000, 'monthly'),
    (demo_budget, 'income', 'scholarship', 'Scholarship', 0, 'monthly'),
    (demo_budget, 'income', 'job', 'Side job', 0, 'monthly');

  -- One application under way (Mauritius-Africa), so the plan isn't empty.
  insert into public.saved_scholarships (user_id, scholarship_id, status)
  select demo_user, s.id, 'applying' from public.scholarships s where s.id = 6;
end;
$$;

-- Only the trigger below may call it.
revoke execute on function public.fill_demo_account(uuid) from public, anon, authenticated;

-- Every new user gets a profile, as before. Demo visitors also get the sample student.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  if new.is_anonymous then
    perform public.fill_demo_account(new.id);
  end if;
  return new;
end;
$$;
