# Mizan — student cost planner (Cosmo Hacks 2026)

Mizan (Arabic for "balance") is a web app that shows a university student in Nouakchott, Mauritania,
their monthly money gap and which scholarships could close it.

- Hackathon: Cosmo Hacks 2026, College+ division, solo. Theme: Tech for Student & Community Life.
- Also aiming at the GradBuddy prize: "best project that helps students make informed decisions about paying for education".
- Judging (20 points each): creativity, functionality, technical implementation, impact/theme fit, presentation.
- Judges read the commit history and may ask me to explain the code. AI use is allowed and will be disclosed.
- Target: core flow frozen Sun 3 Jan 2027, submit Wed 6 Jan 2027.

## How to work with me
- Ask me before each major step. Explain each new file in 2-3 lines so I can explain it to judges.
- Small commits with clear messages, one per working step.
- Never reuse code from my other projects (Darsi, Coupures.mr). This must be a new project.
- If a step is getting big, tell me and suggest what to cut. The what-if screen is the first thing to cut.

## Stack
- React + TypeScript with Vite (not Next.js; there is no server rendering to show).
- Tailwind CSS, Recharts for charts.
- Supabase: Postgres, Auth with email + password (no magic link), RLS on every table.
- Vitest for tests, GitHub Actions runs them on every push.
- Deployed on Vercel.

## Rules
- Only the Supabase anon key in the frontend, read from .env.local (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY). .env* is in .gitignore. Never use or commit the service_role key.
- Amounts are whole numbers of MRU. Scholarships in EUR/USD convert with one fixed rate per currency, stored with its date and labelled "approximate".
- Schema in supabase/migrations, seed data in supabase/seed.sql, so anyone can rebuild the database from the repo.
- UI in English. Laptop browser first (the demo video is recorded there), then check on a phone.
- Any sample data shows a "Sample data" badge in the UI.

## Design
- Search Mobbin (web first, mobile only where web has nothing) for references.
- Style direction, picked 28 Dec 2026: **"One big answer"** (layout patterns from Wise). Each screen asks one question or gives one answer.
  - Single main column, very large key number on one solid accent block, rounded controls, generous spacing, white background.
  - Budget screen keeps the running total visible while scrolling.
  - Font: Figtree. Colours: accent `#23408E`, accent tint `#EEF2FB`, ink `#141B2D`, muted text `#566078`, control border `#7F8AA3`, shortfall `#B3401F` (only for a shortfall or an error).
- Borrow layouts and patterns only, never logos, colours or illustrations from another app.
- Save every reference used to a Mobbin collection named "Mizan".
- Set one accent colour, one font and a spacing scale in the Tailwind config, and keep all six screens consistent.

## Core user flow (one path, under a minute)
1. Sign in with email and password (a seeded demo account exists for the video).
2. Profile: city, institution, programme, level (Licence or Master), year, living situation (with family / renting).
3. Budget: costs prefilled from the city template (rent, transport, food, books, internet, fees); student edits them. Income: family, scholarship, side job.
4. Gap: "You are short X MRU a month, Y over the academic year", month-by-month chart, biggest cost categories.
5. Scholarships matching level, field and country, each with amount, deadline, "closes N% of your gap" and the reasons it fits (e.g. "Licence · Engineering · Mauritania"). No match %: every result already fits fully.
6. What-if: change one thing (live with family, 10-hour side job, a saved scholarship) and compare the gap side by side with the base budget.
7. Save scholarships to a plan with deadline and status (interested / applying / submitted).

## Screens (build in this order)
| # | Screen | Shows | Due |
|---|---|---|---|
| 1 | Landing + sign in | One sentence on the problem, sign in / sign up, "Try the demo" | Mon 28 Dec |
| 2 | Profile setup | Multi-step form with step count, defaults filled | Tue 29 Dec |
| 3 | Budget | Costs and income lists from city template; amount + monthly/yearly/once | Wed 30 Dec |
| 4 | Gap result | Big monthly gap + yearly total, chart, top categories | Fri 1 Jan |
| 5 | Scholarships | Matched cards: amount, deadline chip, "closes N% of your gap", reasons it fits, Save, sample badge | Sat 2 Jan |
| 6 | Plan + what-if | Saved scholarships with status; base vs scenario side by side | Sun 3 Jan |

## Database (Supabase)
| Table | Key columns | Access (RLS) |
|---|---|---|
| profiles | id (= auth.users.id), full_name, country_code, city, institution, programme, level, year, living_situation, currency | owner only |
| cost_templates | id, country_code, city, category, monthly_amount, source_note, last_checked, is_sample | signed-in users read; no writes from the app |
| budgets | id, user_id, name ("Base", "Live with family"), base_budget_id (null for base), start_month, months | owner only |
| budget_items | id, budget_id, kind (cost/income), category, label, amount, frequency (monthly/yearly/once) | owner, through the budget's user_id |
| scholarships | id, name, provider, url, eligible_levels[], eligible_fields[], home_countries[], study_country, amount, currency, frequency, deadline, last_checked, is_sample | signed-in users read |
| saved_scholarships | user_id, scholarship_id, status (interested/applying/submitted), note; primary key (user_id, scholarship_id) | owner only |

## Core logic (carries the technical score, keep it small and tested)
- `computeGap(items, months)`: pure TypeScript function in its own file (src/lib/computeGap.ts). Turns budget items into monthly totals and the gap. 6-8 Vitest tests: yearly fee spread over months, one-off cost in month 1, income larger than costs, empty budget, mixed frequencies.
- `match_scholarships(profile_id)`: Postgres function called with supabase.rpc. Returns scholarships whose level, field and home country fit the profile and whose deadline hasn't passed. RLS still applies.

## Data
- Nouakchott cost template: from my own spending plus 3-4 classmates; labelled "based on 5 students, Jan 2027", is_sample = true.
- Scholarships: 8-12 entries typed from official pages, each with url and last_checked. Anything not checked is is_sample = true.

## Later (polish, 4-6 Jan)
- Empty, loading and error states; phone check.
- README: problem, architecture diagram, key decisions (RLS, matching in SQL, tested gap maths), how to run, AI tools used.
- Seeded demo account for the video.
