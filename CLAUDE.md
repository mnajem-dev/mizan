# Mizan — student cost planner (Cosmo Hacks 2026)

Mizan (Arabic for "balance") is a web app that shows a university student in Nouakchott, Mauritania,
their monthly money gap and which scholarships could close it.

- Hackathon: Cosmo Hacks 2026, College+ division, solo. Theme: Tech for Student & Community Life.
- Also aiming at the GradBuddy prize: "best project that helps students make informed decisions about paying for education".
- Judging (20 points each): creativity, functionality, technical implementation, impact/theme fit, presentation.
  Ties go to impact, then functionality, then technical.
- Judges read the commit history and may ask me to explain the code. AI use is allowed and will be disclosed.
- My last hackathon lost most marks on the demo and on technical depth. So: one flow that always works,
  tested money maths, a clear README, and a live site that never breaks during the video.
- Official deadline: Mon 18 Jan 2027, 22:00 my time. My own target: **core frozen Sun 3 Jan, submit Wed 6 Jan 2027.**
- Times in this file are my time zone, Africa/Nouakchott (UTC+0).

## How to work with me
- At the start of each session, read this file, run `git log --oneline -15`, and tell me in 3-4 lines
  what today's step is (from "Schedule" below) and what you will do first. Then wait for my go.
- Ask me before each major step. Explain each new file in 2-3 lines so I can explain it to judges.
- Small commits with clear messages, one per working step. At least one commit on every build day.
- When an item in "Status" or "Schedule" is finished, tick it in this file in the same commit.
- Never reuse code from my other projects (Darsi, Coupures.mr). This must be a new project.
- If a step is getting big, tell me and suggest what to cut. **The what-if screen is the first thing to cut.**
- Before saying something is done: `npm run lint`, `npm test` and `npm run build` all pass.
- Don't change the database by hand. Every schema change is a new file in supabase/migrations.
  Tell me when a migration needs applying to the live project; I apply it.
- Don't add packages I didn't agree to. Ask first and say why.

## Stack
- React + TypeScript with Vite (not Next.js; there is no server rendering to show). React Router.
- Tailwind CSS v4 (tokens in src/index.css `@theme`), Recharts for charts.
- Supabase: Postgres, Auth with email + password (no magic link), RLS on every table.
- Vitest for tests, oxlint for lint. GitHub Actions runs lint, tests and build on every push.
- Deployed on Vercel: every push to `main` deploys production at https://mizan-sigma-five.vercel.app.

## Rules
- Only the Supabase publishable (anon) key in the frontend, read from .env.local
  (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY). .env* is in .gitignore (except .env.example).
  Never use or commit the service_role / secret key, and never paste a key into code, tests, README or a commit.
- Amounts are whole numbers of MRU. Scholarships are stored in their own currency (MRU, EUR or USD).
  Convert EUR and USD to MRU with one fixed rate per currency in one file (src/lib/rates.ts), each with
  its date and source, labelled "approximate" in the UI. Ask me for the rates and their date; don't guess them.
- Schema in supabase/migrations. Cost template seed in supabase/seed.sql. Scholarship rows live in
  migrations 20261231120000_scholarships_and_matching.sql and 20261231140000_split_chinese_scholarship_by_level.sql
  (rerunnable, fixed ids). Anyone must be able to
  rebuild the database from the repo.
- UI in English. Laptop browser first (the demo video is recorded there), then check on a phone.
- Any sample or unconfirmed data shows the "Sample data" badge (SampleBadge component) in the UI.
- Accessibility basics: a label on every input, visible focus, AA text contrast, status messages with role="status".

## Design
- Mobbin references (web first, mobile only where web has nothing), saved to a Mobbin collection named "Mizan".
  Borrow layouts and patterns only, never logos, colours or illustrations from another app.
- Style direction, picked 28 Dec 2026: **"One big answer"** (layout patterns from Wise). Each screen asks one question or gives one answer.
  - Single main column, very large key number on one solid accent block, rounded controls, generous spacing, white background.
  - Budget screen keeps the running total visible while scrolling.
  - Font: Figtree. Colours: accent `#23408E`, accent tint `#EEF2FB`, ink `#141B2D`, muted text `#566078`, control border `#7F8AA3`, shortfall `#B3401F` (only for a shortfall or an error).
- Use only the tokens in src/index.css (no one-off colours) and keep all six screens consistent.
- For each new screen (gap, scholarships, plan, what-if), look up Mobbin references first and show me one or two
  before building, inside the "One big answer" direction:
  - Gap: overview/dashboard screens, spending breakdown charts → one big number, chart under it, top categories as a list.
  - Scholarships: search results and listing cards (job boards are close) → card with amount, deadline chip, Save.
  - Plan + what-if: plan/pricing comparison, saved items, status tags → two columns side by side, status chips.

## Core user flow (one path, under a minute)
1. Sign in with email and password (a seeded demo account exists for the video), or "Try the demo".
2. Profile: city, institution, programme, field, level (Licence or Master), year, living situation (with family / renting).
3. Budget: costs prefilled from the city template (rent, electricity and water, transport, groceries, lunch out, phone;
   rent, electricity and water, and groceries are 0 when living with family). The student adds books and yearly fees and edits the rest.
   Income: family, scholarship, side job. Each item is monthly, yearly or once.
4. Gap: "You are short X MRU a month, Y over the academic year", month-by-month chart, biggest cost categories.
5. Scholarships matching level, field and country, each with amount (in MRU, approximate), deadline,
   "for living in <country>" and the reasons it fits (e.g. "Licence · Engineering · Mauritania").
   No "closes N% of your gap" (decided 31 Dec): all 9 scholarships pay for living abroad, not in Nouakchott.
   No match %: every result already fits fully.
6. What-if: change one thing (live with family or a 10-hour side job) and compare the gap side by side with the base budget.
   No "add a saved scholarship" (dropped 31 Dec): they pay for living abroad, not in Nouakchott.
7. Save scholarships to a plan with deadline and status (interested / applying / submitted).

Step 6 is the creative hook and the "informed decision" GradBuddy asks for, but steps 1-5 and 7 already make a complete demo.

## Screens (build in this order)
| # | Screen | Route | Shows | Due | Status |
|---|---|---|---|---|---|
| 1 | Landing + sign in | `/` | One sentence on the problem, sign in / sign up, "Try the demo" | Mon 28 Dec | Done |
| 2 | Profile setup | `/profile` | Multi-step form with step count, defaults filled | Tue 29 Dec | Done |
| 3 | Budget | `/budget` | Costs and income lists from city template; amount + monthly/yearly/once; running total; saves | Wed 30 Dec | Done |
| 4 | Gap result | `/gap` | Big monthly gap + yearly total, running-total chart, top categories | Fri 1 Jan | Done |
| 5 | Scholarships | `/scholarships` | Matched cards: amount "for living in <country>", deadline chip, reasons it fits, Save, sample badge | Sat 2 Jan | Done |
| 6 | Plan + what-if | `/plan` | Saved scholarships with status; base vs scenario side by side | Sun 3 Jan | Done |

## Database (Supabase, project "mizan")
All six tables exist with RLS on (migration 20261228130000_create_tables.sql). Signed-out visitors get nothing.
| Table | Key columns | Access (RLS) |
|---|---|---|
| profiles | id (= auth.users.id), full_name, country_code, city, institution, programme, field, level, year, living_situation, currency | owner reads/updates; row created by the `handle_new_user` trigger |
| cost_templates | id, country_code, city, category, monthly_amount, source_note, last_checked, is_sample | signed-in users read; no writes from the app |
| budgets | id, user_id, name ("Base", "Live with family"), base_budget_id (null for base), start_month, months | owner only; one base budget per user; a what-if could point to the same user's base (base_budget_id is unused: the what-if isn't saved) |
| budget_items | id, budget_id, kind (cost/income), category, label, amount, frequency (monthly/yearly/once) | owner, through the budget's user_id |
| scholarships | id, name, provider, url, eligible_levels[], eligible_fields[], home_countries[], study_country, amount, currency, frequency, deadline, last_checked, is_sample | signed-in users read. No source_note column: sources are SQL comments in the migration |
| saved_scholarships | user_id, scholarship_id, status (interested/applying/submitted), note; primary key (user_id, scholarship_id) | owner only (Save on the scholarships screen) |

Conventions: an empty eligible_levels / eligible_fields / home_countries list means "open to everyone";
a null deadline means "no single fixed date" (it still matches; show "check the page").

## Core logic (carries the technical score, keep it small and tested)
- `computeGap(items, months)` in src/lib/computeGap.ts — **done**, 8 Vitest tests. Pure function: monthly
  totals and the gap; yearly items spread over the months in whole MRU, one-off items in month 1.
  Reuse it for the gap screen and for what-if; don't write a second version of the maths.
- `match_scholarships(profile_id)` — **done** (migration 20261231120000, applied to the live project).
  SQL function with `security invoker`, so RLS still applies; call it with `supabase.rpc('match_scholarships', { profile_id })`.
  Returns fitting scholarships whose deadline is today or later (or has none), soonest first.
- `runningGap(byMonth)` and `topCosts(items, months)` in src/lib/gapSummary.ts — **done**, 4 tests. Both build on
  computeGap: the chart's "short so far" bars and the biggest costs on the gap screen.
- `toMru(amount, currency)` in src/lib/rates.ts — **done**, 4 tests (fixed dated rates; rounds to whole MRU).
- `fitReasons(student, scholarship)` in src/lib/fitReasons.ts — **done**, 2 tests. The "Licence · Any field · Mauritania" chips.
- `applyChange(items, change)` in src/lib/whatIf.ts — **done**, 3 tests. The what-if: takes the base items and one
  change, returns new items; computeGap runs on both. Side job pay starts empty, the student types it.

## Demo accounts
- "Try the demo" uses Supabase anonymous sign-in: each visitor gets a throwaway account of their own (picked 31 Dec).
  The new-user trigger calls `fill_demo_account` (migration 20261231170000), which adds a sample student, a budget
  and one saved scholarship. Its income, books and fees are made-up examples. DemoBanner says so on every screen.
- Needs "Allow anonymous sign-ins" on in the Supabase dashboard. The security advisor will then list warnings about
  anonymous access: expected, because demo visitors use the same RLS rules as everyone and see only their own rows.
- The recorded video uses a separate, normal demo account.

## Data
- Nouakchott cost template (supabase/seed.sql): 6 categories from combien-coute.net, read 28 Dec 2026,
  is_sample = true, labelled "public price sites, Dec 2026, approximate". (Asking classmates was dropped.)
  Books: my own monthly figure, still to add. Fees: a yearly budget item, not a template row.
- Scholarships: 10 rows (5 confirmed on official pages, 5 is_sample). China is split into Licence (row 8) and Master
  (row 10) by migration 20261231140000. Eiffel's 2027 call is closed, so its deadline hides it.
- Exchange rates: 1 EUR = 43.29 MRU, 1 USD = 40.88 MRU (Banque Centrale de Mauritanie, 31 Dec 2026), kept only in
  src/lib/rates.ts. The RatesNote component shows source and date on every screen with a converted amount.

## Status on 31 Dec 2026 (checked against the repo and the live project)
Done:
- [x] Vite + React + TS + Tailwind scaffold, design tokens, Figtree (28 Dec)
- [x] Email + password auth; landing and sign-in screen
- [x] Six tables with RLS + new-user profile trigger (migration applied)
- [x] Nouakchott cost template seed; "living with family" zeroes rent, utilities, groceries (tested)
- [x] Profile setup form (with field, used for matching)
- [x] Budget screen saving to Supabase, running total from computeGap
- [x] computeGap + 8 tests (planned for Fri 1 Jan, done early)
- [x] Scholarship rows + match_scholarships function (migration applied, 9 rows live)
- [x] Vercel production deploy follows `main`; env vars set for Production

Not done yet (in build order):
- [x] GitHub Actions workflow: `npm ci`, lint, test, build on every push and PR (green check in the repo)
- [x] Recharts installed; gap result screen at /gap, linked from the budget screen
- [x] rates.ts with tests; scholarships screen calling the rpc, amount "for living in <country>", fit reasons, Save, sample badges
- [x] Plan screen: saved scholarships, change status, remove
- [x] What-if: one change, side-by-side gap (worked out live, not saved)
- [x] "Try the demo" wired up (throwaway accounts, tested live 31 Dec)
- [ ] Seeded demo account for the video
- [x] Empty, loading and error states on every screen; phone check (375px in a browser, not yet on a real phone)
- [x] README.md at the repo root (supabase/README.md is only the CLI boilerplate): written 31 Dec, still needs the video link
- [ ] Books figure in the cost template

## Schedule (one day = one step; tick as you go)
- [x] Mon 28 Dec: Mobbin + tokens, repo, Supabase, auth, migration, landing, first deploy
- [x] Tue 29 Dec: cost template seed, profile screen
- [x] Wed 30 Dec: budget screen, saving to Supabase
- [x] Thu 31 Dec: no building planned (scholarship data and match function were added anyway)
- [x] **Fri 1 Jan:** (done early, 31 Dec) GitHub Actions CI; install Recharts; gap result screen (big monthly gap, yearly total,
      month-by-month chart, top 3 cost categories); "See my gap" button on the budget screen
- [x] **Sat 2 Jan:** (done early, 31 Dec) rates.ts + fitReasons with tests; scholarships screen (rpc, cards,
      deadline chip, amount "for living in <country>", reasons, Save to saved_scholarships, sample badge, "approximate" rate note)
- [x] **Sun 3 Jan:** (done early, 31 Dec) plan screen (status chips); what-if (drop it first if short of time); run the whole flow
      5 times on the live site and fix every bug. **Core frozen tonight**: after this, only fixes and polish.
- [x] **Mon 4 Jan:** (done early, 31 Dec) empty/loading/error states, phone check, sample badges everywhere they apply,
      "Try the demo", README, repo hygiene pass (see Definition of done)
- [ ] **Tue 5 Jan:** seed the demo account and its data; I rehearse and record a draft video. Fix only what the draft shows.
- [ ] **Wed 6 Jan:** I update the two exchange rates and their date in src/lib/rates.ts; final checks from the Definition of done; I record the final video and submit on Devpost.
- 7-17 Jan: buffer for fixes only. Devpost allows edits until the deadline. No new features.

If we fall behind: drop what-if first. Submitting Fri 8 Jan still leaves 10 days of margin.

## Definition of done for submission
README.md (repo root):
- [x] The problem in one paragraph, in my words, and who it is for (students in Nouakchott)
- [ ] Live link, screenshots of the main screens, link to the demo video (I add the link)
- [x] Architecture diagram (Mermaid: React on Vercel → Supabase Auth + Postgres with RLS, rpc match_scholarships)
- [x] Key decisions: RLS on every table; matching in SQL with security invoker; computeGap as one tested pure function; whole MRU; email + password instead of magic link
- [x] Data sources and honesty: what is sample, where each number comes from, rate dates
- [x] How to run locally: env vars, `npm install`, `npm run dev`, applying migrations and seed
- [x] Tests and CI badge
- [x] AI tools used and for what (Claude Code for code, with my review; Claude for planning and data research)
- [x] Built during Cosmo Hacks 2026 (from 28 Dec 2026), new code only

Repo hygiene:
- [ ] CI green on `main`; lint, tests and build pass locally
- [x] No secrets anywhere in the repo or its history (`git log --all -p | grep -E "sb_secret_[A-Za-z0-9]|eyJ[A-Za-z0-9_-]{20}"` finds nothing)
- [x] No dead code, stray TODOs, console.logs, or placeholder text such as "not connected yet"
- [x] package.json description set; a LICENSE (MIT, picked 31 Dec)
- [x] Commit history readable: clear messages, no "fix fix" chains

Deploy checks (I do the dashboard parts; tell me what to check):
- [ ] Vercel production is on the latest `main` commit and loads signed out
- [ ] Supabase Auth Site URL and redirect URLs point to the live site; sign-up and sign-in work there
- [ ] Supabase security advisor shows no warnings for our tables or functions
- [ ] Every route works after a hard refresh on the live site (SPA rewrites)

Demo-ready data:
- [ ] Demo account: profile filled (Licence, computing, Nouakchott, renting), budget with books and yearly fees,
      so the gap is clear and at least 3 scholarships match, including one with a deadline in the next few months
- [ ] One field left for me to change on camera
- [ ] Sample badges visible where data is sample; rates labelled approximate

## Open questions for me (ask, don't decide)
- My monthly books figure, and Supnum's yearly fees for the demo account.

## Reminders for me only (not for Claude Code to do)
- Discord: whether past workshop recordings count; takeaways if they do. Thunderstrike workshop Mon 18 Jan 16:30, form right after.
- Video: 2-3 minutes, division stated in the first seconds, live site not slides; test the link signed out.
- Devpost write-up, screenshots, AI disclosure; submit Wed 6 Jan.
- Open the live site around 13 Jan and 17 Jan and during judging (18-22 Jan) so the free Supabase project doesn't pause.
- Vercel env vars are Production only; add them to Preview if I start using branch previews.
