# Companion jobs and taxes (plan)

Personal (home) island. Carrots still come ONLY from learning; jobs and taxes only spend carrots or save effort.

## Jobs (`jobs.js`, `window.POCO_JOBS`, data in `ECO().jobs`)
- Any owned companion (world/pets.js) can be hired for one job. The player's MAIN companion (the active one that follows you) is the Manager: no wage, but jobs only run while you own a main companion; the Manager makes the others work and gives a daily report ("Kiwi watered 6 plots, Pip fed the chickens, Fox caught 2 fish").
- Jobs and daily wages (carrots, paid automatically each local day from the wallet, same catch-up rules as farm-state.js / crops-state.js):
  | job | what it does each day | wage |
  |---|---|---|
  | farmhand | feeds animals from the feed bag, collects eggs/milk/wool/honey | 4 |
  | gardener | waters every planted plot, clears dead plants | 5 |
  | harvester | harvests ready crops into the bag, replants the same seed if seeds are in the bag | 6 |
  | fisher | catches 1-3 fish a day into the fish list/bag | 5 |
  | cook | cooks one known recipe if ingredients are there (after kitchen.js lands) | 7 |
  | accountant | files your taxes: lowers the tax rate and pays the bill on time | 8 |
- If the wallet can't pay a wage, that worker skips the day (no debt), and the report says so. Fire/re-hire any time. A worker still needs its own food (pets hunger): an unfed worker doesn't work.
- Visible on the island: workers walk to their spot and do a simple work animation (watering can, basket, rod, ledger); the Manager stands near the house.

## Taxes (`ECO().tax`)
- The tax collector is an original NPC who visits the home island every Monday (local week) with a bill.
- Bill = 5% of carrots earned last week + 2 per owned farm/land tier (property). With an accountant hired: 2% + 1 per farm, and it is paid automatically on time.
- Without an accountant you must pay the bill yourself (Pay button on the collector or in the phone). Unpaid after 3 days: +10% late fee per week, and the shop is closed (can't buy) until it's paid. Learning still works; nothing dies from taxes.
- Tax history page (bills, paid, saved by the accountant).
- Missions can ask "pay your taxes on time".

## Who builds what
- Opus B2: jobs.js + tax logic + jobs_test.js, pages (hire/fire board, daily report, tax bill, history) reachable from the phone (Companions app + a Taxes app) and the 2D Island/Me tabs, app.js wiring through a guarded `JOBS()`, hooks into farm-state.js / crops-state.js / fishing / kitchen through their public APIs.
- Astra 10: 3D: tax collector NPC (original design, arrives by small boat or walks from the dock on Mondays, tap to see the bill), workers' work animations and props (watering can, basket, rod, ledger, apron), manager idle spot, accountant's desk prop, icons for the phone apps.
