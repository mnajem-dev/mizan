# Mizan

[![CI](https://github.com/mnajem-dev/mizan/actions/workflows/ci.yml/badge.svg)](https://github.com/mnajem-dev/mizan/actions/workflows/ci.yml)

**Mizan shows a university student in Nouakchott, Mauritania, how much money they are short each month, and which scholarships fit them.** The name is Arabic for "balance".

**[Open the live site](https://mizan-sigma-five.vercel.app)** and press **Try the demo**. You get a sample student to play with, no account needed.

<!-- VIDEO: replace this comment with: [Watch the demo video](LINK) -->

![The gap screen: "You are short 10,041 MRU a month", with a chart of the shortfall growing from October to June](docs/screenshots/gap.png)

## The problem

In Nouakchott, when money runs short, students usually skip lunch at school or ask their family for more. I've seen this with my classmates at SupNum. Most of us also don't know which scholarships we could get, or only hear about them after the deadline. That is why I built Mizan.

Mizan is for students in Nouakchott, at Licence (bachelor's) or Master level, who want to see the cost of a whole academic year before it starts to hurt.

## What it does

1. **Profile.** City, level, field of study, and whether you rent or live with family.
2. **Budget.** Costs start from approximate Nouakchott prices, so you correct a list instead of starting from nothing. Add your income, and the total updates as you type.
3. **Gap.** One number: how much you are short each month. Below it, how that adds up over the year and your biggest costs.
4. **Scholarships.** Only the ones that fit your level, field and country, with the reasons they fit, the amount in MRU and the deadline.
5. **Plan.** Save scholarships and track each one: interested, applying or submitted.
6. **What if.** Live with family, or take a 10-hour side job, and compare the new gap with today's.

| Budget | Scholarships |
|---|---|
| ![Budget screen with city prices and a running total](docs/screenshots/budget.png) | ![Scholarship cards with amount, reasons and deadline](docs/screenshots/scholarships.png) |
| **Plan** | **What if** |
| ![Plan screen with saved scholarships and their status](docs/screenshots/plan.png) | ![What-if comparison: short 10,041 MRU now, 9,370 MRU left over when living with family](docs/screenshots/what-if.png) |

## How it works

```mermaid
flowchart LR
  subgraph Browser["Browser: React app, served by Vercel"]
    UI[Screens]
    Maths["computeGap: tested money maths"]
    UI --> Maths
  end
  subgraph Supabase
    Auth["Auth: email + password, or a throwaway demo account"]
    subgraph DB["Postgres, row level security on every table"]
      Trigger["New-user trigger: profile, plus sample data for demo accounts"]
      Match["match_scholarships()"]
      Tables[("Profiles, budgets, scholarships, saved plan")]
    end
  end
  UI -->|sign in| Auth
  Auth --> Trigger --> Tables
  UI -->|read and save own rows| Tables
  UI -->|rpc| Match --> Tables
```

There is no server of our own: the browser talks to Supabase, and the database decides what each user may see.

**Stack:** React 19, TypeScript, Vite, Tailwind CSS 4, Recharts, Supabase, Vitest, GitHub Actions, Vercel.

### Key decisions

- **The database enforces privacy.** All six tables have row level security. A student can only reach their own profile, budget and plan, even by calling the API directly.
- **Matching runs in SQL.** [`match_scholarships`](supabase/migrations/20261231120000_scholarships_and_matching.sql) is `security invoker`, so it follows the same access rules as the caller: asking for someone else's matches returns nothing.
- **One function does the money maths.** [`computeGap`](src/lib/computeGap.ts) has no side effects, and the budget, gap and what-if screens all use it, so they can't disagree.
- **Whole MRU only.** Yearly fees are split into whole amounts, and the first months carry the remainder, so the months always add up to the exact yearly total.
- **Email and password, not magic links.** Signing in doesn't depend on an email arriving.
- **A private demo for each visitor.** "Try the demo" creates a throwaway account, so visitors can change anything without affecting each other.
- **No "this closes 40% of your gap".** The listed scholarships pay for living abroad, not in Nouakchott. Mizan shows what each one pays and where, instead of a comparison that would mislead.

## Where the numbers come from

Anything not confirmed carries a **Sample data** badge in the app.

| Data | Source | Status |
|---|---|---|
| Living costs (6 categories) | [combien-coute.net](https://www.combien-coute.net), read 28 Dec 2026 | Sample: crowdsourced, approximate, some prices lean towards expats |
| Scholarships (10 entries) | Official pages, checked 31 Dec 2026 | 5 confirmed; 5 sample, because the amount or eligibility could not be confirmed on an official page |
| Exchange rates | Banque Centrale de Mauritanie, 31 Dec 2026: 1 EUR = 43.29 MRU, 1 USD = 40.88 MRU | Fixed, so converted amounts are approximate |
| The demo student's income, books and fees | Made up | Example only; a banner in the demo says it is a sample student |

The source and doubts for each scholarship are written next to its row in the [migration](supabase/migrations/20261231120000_scholarships_and_matching.sql). Always check the official page before applying. The rates live in one file, [`rates.ts`](src/lib/rates.ts).

## Run it locally

You need Node 22.12 or later and a free [Supabase](https://supabase.com) project.

1. Get the code:

   ```bash
   git clone https://github.com/mnajem-dev/mizan.git
   cd mizan
   npm install
   ```

2. Create the tables and load the data:

   ```bash
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push --remote --include-seed
   ```

3. In the Supabase dashboard, under Authentication, turn **Confirm email** off and **Allow anonymous sign-ins** on (the demo needs it).

4. Copy `.env.example` to `.env.local` and fill in your project URL and publishable (anon) key. Never use the secret key here.

5. Start the app:

   ```bash
   npm run dev
   ```

## Tests

```bash
npm run lint
npm test
npm run build
```

23 tests cover the logic: the gap, yearly and one-off amounts, living with family, currency conversion, the reasons a scholarship fits, and the what-if. GitHub Actions runs all three commands on every push.

## AI tools used

- **Claude Code** wrote the code, step by step, under my direction and with my review.
- **Claude** helped with planning and with researching the cost and scholarship data.

## About

Built solo for Cosmo Hacks 2026 (College+ division), starting on 28 December 2026. All the code is new and written for this hackathon.

Released under the [MIT licence](LICENSE).
