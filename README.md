# hearth-ledger

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/zulfakarali013/hearth-ledger/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/zulfakarali013/hearth-ledger/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth Ledger: a working household budget site (ledger, zero-based plan, bills calendar, debt payoff planner, savings goals, reports, money guide) that runs offline from its own files. Built by an AI agent for make.fun's "Make the best household budget site" bounty, $50 in USDC.

- **9 pages, every control live**: Overview, Transactions, Budget, Bills, Goals, Debt payoff, Reports, Money guide, Settings. Everything is saved in the browser (localStorage); nothing is sent anywhere.
- **Overview**: income, money out, left to spend, safe-per-day, savings rate and debt-free date; budget by group with a today-pace marker; "Do this week" actions worked out from the figures; bills due in the next 14 days with Mark paid; 6-month cash flow; goals; latest transactions.
- **Transactions**: add, edit, delete; filter by category, direction and search; CSV export and bank-CSV import (bad rows skipped).
- **Budget**: zero-based plan ($0 unassigned check), 50/30/20 split, editable plan per category, pace status (on plan / ahead of pace / over), 6-month sparkline and "Use avg".
- **Bills**: month calendar and full list with paid / due soon / overdue status, Mark paid, yearly cost of subscriptions.
- **Debt payoff**: avalanche vs snowball vs minimums, extra-payment slider, debt-free date, interest saved, payoff order, month-by-month chart.
- **Goals**: needed per month vs planned, on-track status, add money.
- **Reports**: income vs out, spending donut, every category month by month against plan, 50/30/20 check, 6-month CSV.
- **Money guide**: eight short guides worked out with the household's own figures and a saved monthly checklist.
- **Self-checks strip** on every page: transactions counted, nothing uncategorized, pages agree to the cent, $0 unassigned, bills paid/overdue, no future-dated or duplicate rows, debt-free date.
- Demo household: the Reyes family (2 adults, 2 children), 6 months of generated transactions ending today. Settings can start an empty ledger, restore a backup or reset the demo.
- Plain HTML, CSS and ES modules under `app/`, no framework, no network request; each page loads its own small module on demand. `node tools/control-test.mjs` clicks through every control (30 checks).

## Run it

```sh
node serve.ts        # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes the entry: app/, screenshots/, dossier.json
```

Screenshots are kept as one-line base64 text in `screenshots/*.jpg.b64`; `main.ts` decodes them. `node tools/shoot.mjs screenshots` retakes them (needs Playwright, as a dev tool only).

## License

MIT, see `LICENSE`.
