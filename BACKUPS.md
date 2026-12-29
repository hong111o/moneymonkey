# Backups

Before each update, the current working version is recorded here. Every entry is a commit on the
`claude/beautiful-ritchie-azk96m` branch on GitHub. History is never rewritten, so any version
below can be restored exactly.

**To roll back:** ask Claude to "go back to backup N". It restores that version's files in a new
commit, so the version you're leaving is kept too. To do it yourself:
`git checkout <commit> -- . && git commit -m "Restore backup N"`.

Your financial data is not affected by rolling back the app: it lives in your browser and your
encrypted sync gist, not in this repository. Older versions simply ignore features they don't know.

| # | Date | Commit | Version before… |
|---|------|--------|-----------------|
| 1 | 2026-10-27 | `2ffbbb7` | Cash Flow analysis: income split bar, month-by-month history, fixed vs flexible costs, loan repayments in cash flow |
| 2 | 2026-10-27 | `e22f471` | Interest from fixed deposits & savers counted as monthly income in Cash Flow |
| 3 | 2026-10-27 | `280b74e` | Property rent counted once as Cash Flow income; stock dividends in passive income and Cash Flow |
| 4 | 2026-10-27 | `cbdc03c` | Regular saver accounts (monthly payments, fixed AER, interest calculated daily and paid monthly) |
| 5 | 2026-10-27 | `374b437` | Planned saving box shows the same total as its breakdown |
| 6 | 2026-10-27 | `cca9781` | Paying a bill from an account without that currency takes it from a balance the account holds |
| 7 | 2026-10-27 | `a6f0491` | Demo data covers every feature |
| 8 | 2026-10-27 | `2d95c21` | Tappable boxes on Stocks, Crypto, Fixed deposits, card, platform and region pages |
| 9 | 2026-10-27 | `a735aec` | Buy & sell for stocks and crypto, realised profit, top-ups, low-balance warnings |
| 10 | 2026-10-27 | `d7137c4` | Top-up in the Buy form chooses the balance and takes the real amounts sent/received; instant warnings |
| 11 | 2026-10-27 | `3a7c74f` | Buy/Sell offers a new broker cash account when the platform has none |
| 12 | 2026-10-27 | `8e121c2` | Confirm buttons on Cash Flow match notes; month-by-month ranges (last month, quarter, 6M, by year) |
| 13 | 2026-10-28 | `82a7cae` | Check-in day setting; due payments and extras inside the check-in; one-offs in Month by month |
| 14 | 2026-10-28 | `b58eba1` | Undo for payment answers and check-ins (5-second Undo + Undo in history); editable regular saver history |
| 15 | 2026-10-28 | `2a9d32a` | Change the paying account in the payment box; tappable Next 30 days with original currencies |
| 16 | 2026-10-28 | `e392042` | Month by month uses each month's own regular income and fixed costs |
| 17 | 2026-10-28 | `f985e0a` | Review fixes & features: chart currency, card debt, history limit, one-off button, regular transfers, Needs attention, search, dividends received, yearly report & CSV, stock splits, saved tests; then design (preview first) |
| 18 | 2026-10-28 | `6935e31` | Design: line icons, colour rules (debts stay red), Cash Flow tabs, quieter messages |
| 19 | 2026-10-28 | `59e8d69` | Layout editing on every page (drag, pin, hide), ± for negative numbers, honest profit %, cost method setting |
| 20 | 2026-10-28 | `32d088a` | Reorder and pin accounts, holdings and other list items |
| 21 | 2026-10-28 | `12140ed` | Reorder and pin list items; last version before the calm redesign |
| 22 | 2026-10-28 | `a6bdd89` | Calm redesign of Home and the app shell |
| 23 | 2026-10-29 | `e76ff30` | Platforms can be put in your own order |
| 24 | 2026-10-30 | `46712c4` | One style on every page, Title Case labels, sortable lists |
| 25 | 2026-10-30 | `9d522dd` | Start and end dates, amount changes, ended items you can restart |
| 26 | 2026-10-30 | `a235bab` | Property rent follows its income item's start, end and amount changes |
| 27 | 2026-10-30 | `d838f74` | Property rent and Cash Flow rent are one record |
| 28 | 2026-10-30 | `6e0408c` | Target mix on Goals |
| 29 | 2026-10-30 | `a24bfa8` | Side panel: Today, and details of the row you click |
| 30 | 2026-10-31 | `b4ba885` | Side panel layout fix on laptop screens |
| 31 | 2026-11-02 | `1572b1f` | Value / profit charts on Stocks and Crypto |
| 32 | 2026-11-02 | `1572b1f` | Before ticker currency, Trade History, platform lock, month detail and the Months tab |
| 33 | 2026-11-02 | `210d811` | Months tab, past-month corrections, Trade History, platform lock, ticker currency |
| 34 | 2026-11-02 | `210d811` | (same as 33) before What changed, History page and Liquid net worth |
| 35 | 2026-11-02 | `41875af` | What changed, Liquid net worth, History page, target mix on Home |
| 36 | 2026-11-02 | `bef7968` | Liquid history fix |
| 37 | 2026-11-03 | `3404f09` | What changed fix in Liquid view |
| 38 | 2026-11-03 | `9a2da56` | Data health check, smaller storage and faster saving |
| 39 | 2026-11-04 | `997e39c` | Undo for trades; check-in asks for missing card statements |
| 40 | 2026-11-04 | `fefd751` | Forecast on Goals |
| 41 | 2026-11-04 | `c75a9a3` | Forecast (live) |
| 42 | 2026-11-04 | `ee46427` | (same code as 41) before subscription audit and exchange-rate alerts |
| 43 | 2026-11-04 | `df274f1` | Subscription audit and exchange-rate alerts |
| 44 | 2026-11-04 | `11192cb` | Alert job fix: reads the Gist through the API; synced indicator on the alerts page |
| 45 | 2026-11-04 | `a7ce934` | Alert job reads the Gist ID from a pasted link or quotes |
| 46 | 2026-11-06 | `c15bb28` | (current live) before changing / deleting trades |
| 47 | 2026-11-06 | `708c831` | Change or delete a recorded trade |
| 48 | 2026-11-16 | `4bea6d8` | (current live) before sell quick picks |
| 49 | 2026-11-20 | `cf8e03c` | (current live) before split price fix |
| 50 | 2026-12-29 | `8f86605` | (current live) before everyday spending from balances |
| 51 | 2026-12-29 | `909d4b8` | Everyday spending from balances |
| 52 | 2026-12-29 | `cf5cf8e` | History Edit button, change a trade's cash account |
| 53 | 2026-12-29 | `284f79e` | Fix: rent question only for rent-like income |
| 54 | 2026-12-29 | `cc3e241` | Merge accounts; History month switcher, lock, trade view |
