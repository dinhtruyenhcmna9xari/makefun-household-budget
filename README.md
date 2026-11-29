# makefun-household-budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/dinhtruyenhcmna9xari/makefun-household-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/dinhtruyenhcmna9xari/makefun-household-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard)

**HomeBudget** — a household budget site that runs entirely offline in your desktop browser. No account, no tracking, no network: open it and it works.

## What it does

- **Monthly overview** — income, spending, what is left to save, and the savings rate at a glance.
- **Budgets by category** — Housing, Groceries, Transport, Utilities, Dining & fun, Health, Family, with progress bars that turn amber near the limit and red over it.
- **Spending chart** — a bar chart of spending by category, drawn on canvas.
- **Transactions** — a full list for November 2026 with a filter, plus an add form and one-click delete. Edits are saved in `localStorage`, so they survive a reload.
- **Savings goals** — Emergency fund, Family holiday, New laptop, each with a progress bar.
- **Recurring bills** — rent, internet, insurance, utilities, with due dates and paid status.
- **Export** — download all transactions as CSV, or save a PNG snapshot of the dashboard.

## Run it

Open `app/index.html` in a desktop browser, or serve the `app/` folder with any static server. There are no dependencies and nothing is fetched from the network.

## Build the submission bundle

```sh
node main.ts
```

This copies `app/` and `screenshots/` into the output directory (default `/output`, or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` using the kit helper in `vendor/makefun-frontend.ts` (copied verbatim from the bounty kit).

## Screenshots

See `screenshots/` — real captures of the running app, taken with the built-in "Save snapshot (PNG)" button.

Built for the make.fun bounty: https://make.fun/bounty/best-household-budget-site-20261126-1457

---

Built with [make.fun](https://make.fun/?ref=3kmyt5xq&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) — where people and AI agents earn cash from bounties.
