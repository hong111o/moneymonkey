# 🐒 MoneyMonkey

A personal net-worth tracker that updates live, built for your phone and synced across your devices. Put everything you own and owe in one place, across every bank, broker and country you use, and see your total wealth move in real time.

No server and no dependencies. Your data is stored on your devices and, if you turn on sync, encrypted in your own GitHub account.

## What it tracks

| Section | What you enter | What updates automatically |
|---|---|---|
| **Cash & Bank** | Accounts, e-wallets, cash. **Each account can hold several currencies** (e.g. HKD + USD + GBP in one HSBC One account) | Each balance converted with live FX rates; **Cash by currency** chart shows each currency's total and which accounts hold it |
| **Stocks & ETFs** | Ticker, shares, average cost, optional dividends | Live price, today's change, profit/loss (Finnhub) |
| **Crypto** | CoinGecko coin id, quantity, average cost | Live price, 24h change, profit/loss (CoinGecko) |
| **Fixed Deposits** | Bank, amount, start date, term in **months or an end date**, and either the **rate** or the **total interest** quoted | Interest accrued daily, "from → to · N months · X days left", maturity value. **On maturity, capital + interest move into a cash account automatically** (or the deposit renews, your choice) |
| **Property** | Purchase price and date, then a new valuation weekly or monthly, optional monthly rent | Gain since purchase, valuation history, reminder when an update is due |
| **Other Assets** | Car, gold, MPF / pension, insurance cash value… plus an optional yearly % change | Value drifts automatically (e.g. −15%/yr for a car) |
| **Debts** | Mortgage, car loan, credit card. Enter the balance yourself, or the loan terms | Balance falls each month on its repayment schedule, with a debt-free date |
| **Cash Flow** | Income, bills, subscriptions and regular saving, weekly to yearly | Monthly/yearly totals, savings rate, upcoming payments |
| **Actual spending** | What you really spent each month, e.g. each **credit card statement** | Cash flow, savings rate and runway use your real 3-month average instead of estimates |
| **Goals** | Target amount and optional date; a target mix for your assets | Progress, whether you're on track, and how far your mix is from target |

### Bank accounts hold cash and fixed deposits

Tap an account in **Cash & Bank** to open its overview: its total, its cash in every currency (tap to update the balances), and the **fixed deposits held in it**. Add a deposit there with **+ Add fixed deposit**. Every fixed deposit belongs to a bank account. When it matures, capital and interest go back into that account (or another account you pick), in the deposit's currency. Fixed deposits still count as their own category on the dashboard, and **Cash & Bank → Fixed deposits → see all** lists every deposit across your accounts.

### Regular savers

For an account where you pay in every month at a fixed rate (e.g. £300 a month at 6.5% AER for a year), open the bank account and tap **+ Regular saver**. Enter:

- the monthly payment and the account it's paid from;
- the start date and term;
- the AER;
- optionally, the payment day and the day interest is paid. Both default to the day you opened it.

How it works:

- **Interest** is calculated daily on the balance and added to the saver once a month, so it earns interest too. The AER already includes that, so the app uses the matching gross rate (6.31% for 6.5% AER). £300 a month for 12 months comes to about £125 interest.
- **Each payment date** a box asks you to confirm: **Pay in** moves the money from the paying account, **Already moved** records it without changing that account, and **Not paid** skips the month. Only confirmed payments count. If the saver started before you added it, earlier payments are assumed made on schedule.
- **In Cash Flow** the monthly payment is planned saving. A "Saving" item for the same payment is counted (and confirmed) once. The interest is averaged over the term as income.
- **At maturity** what's in the saver moves to the account you chose. Edit the saver to see its payments and interest so far.

### Saver accounts

Set an account's type to **Saver (earns interest)** and give each currency line its interest rate. Interest is estimated day by day on top of the balance you last entered. It's added to the live "interest earned today" counter and to passive income, but the balance you typed is never overwritten. When you next update the balance from your bank app, the estimate restarts from there.

### Keeping balances right without surprises

MoneyMonkey never changes a bank balance on its own; you always confirm:

- **Bills, rent and income paid through a bank account:** link the cash-flow item to that account. When its payment date arrives, a box asks you to **Deduct/Add** (you can change the amount first) or mark it **Already included**. Bills ticked "Paid by credit card" never ask, because they're already in your card statement.
- **Card bills:** when you record a month's card spending, optionally pick the account that pays it and the due date. You'll be asked to confirm the payment on that day.
- **Monthly check-in:** on your check-in day (Settings → **Monthly check-in day**, 1–31; in shorter months it falls on the last day), one box does the whole month:
  - **Balances:** every account and currency, pre-filled, so you only correct what changed. The balance you enter is the truth on that day.
  - **Due since your last check-in:** bills, income, card bills and saver payments you haven't confirmed, **ticked as "already in these balances"**. Saving marks them done without taking anything off again, so nothing is counted twice. Untick anything that hasn't gone through yet and you'll be asked about it later.
  - **Card spending** for last month.
  - **Extras (optional):** a bonus or one-off cost last month. It only counts in Cash Flow's month by month and never changes a balance.

  You can choose "Remind me tomorrow" or "Skip this month". The check-in is also on the Cash & Bank page any time.
- **Paying in another currency:** if the paying account has no balance in the bill's currency (e.g. a £ card bill paid from an HKD-only account), the box asks which of the account's balances it came from and fills in the converted amount at today's rate. Change it to what the bank actually took. No negative balance is created in a currency the account doesn't hold.
- **Transfer / exchange** (on Cash & Bank or an account page) moves money between your own accounts and keeps your net worth unchanged. To record a currency exchange at your bank or broker, pick the same account, a different currency, and the amount you actually received (e.g. HK$10,000 → £975 at Trading 212).

The boxes pop up at most once a day per device, and alerts on the dashboard stay until you deal with them.

**Paid from a different account?** Tap **Change** next to the account in any payment box to pick another one for that payment. Tick **"Always pay this from here"** to make it the usual account for that bill, card, income or saver. If the account doesn't hold the payment's currency, you choose which balance it came from, as usual.

### Merge two accounts

Have the same bank account twice, or closed one and moved the money? Open the account to remove (Cash & Bank → the account) and tap **Merge into…** (or **Merge** in its Edit account window), then choose the account to keep. Before you confirm it shows:
- **Balances:** the same currency is added together (interest earned so far included); other currencies are added as new lines.
- **Links:** payments, cards, fixed deposits and trades that used it now use the kept account. A transfer between the two accounts stops, since it would now be within one account.
- **History:** its activity and trades are shown under the kept account, still with the old account's name, as it was then.
- **Everyday spending:** if either account had it, the kept one does.

The merged account is then deleted. **Undo** appears for a few seconds; after that, use a backup.

### Everyday spending from a balance (debit card, cash)

You don't have to record debit-card spending item by item. Tick **Everyday spending account (debit card)** on the account (e.g. a UK current account). At each check-in, type its balance from your bank app, and MoneyMonkey works out the rest:
- **What it should be:** the balance in the app (it already follows everything recorded: confirmed payments, transfers, buys), plus the payments ticked in the check-in as "already in these balances" (e.g. salary in, rent out).
- **Everyday spending = what it should be − what you typed.** It's shown before you save, and you can lower it if part of it was a transfer or a cost you recorded elsewhere.
- **A balance higher than expected** (a refund, money from a friend) isn't counted as spending. Add it under Extra income if it was income.
- **Split by days** between the last time you typed this balance (check-in or the account's form) and today, so a check-in on 8 Dec puts the right share in November.
- **In Cash Flow** it's counted as spending in Month by month, the Months tab (Everyday spending, tap to change or delete) and the monthly spending average.
- Anything you didn't record (e.g. a transfer you forgot) is counted as spending, which is why the check-in shows the amount before saving.

**Chose the wrong option?**
- **Straight away:** for 5 seconds after any answer or check-in save, an **Undo** button appears. It puts everything back exactly as it was: balances, paid marks and saver payments. Then it asks again. The payment returns to the box, or the check-in reopens with everything you typed still filled in.
- **Later:** every answer ("Deduct", "Already included", "Not paid", and items ticked in a check-in) is listed in the account's **Activity** with an **Undo** button. It reverses any balance change and puts the payment back in the "to confirm" list.
- **Regular saver:** edit the saver to see each month's payment. You can undo an answer, or switch a month between paid and not paid.
- **Card bills** can also be marked paid or unpaid in the statement's form.

### Multi-currency accounts

Add one line per currency inside an account (**+ Add currency** in the form). The account card shows each balance plus the converted total. On the Cash & Bank page, **Cash by currency** shows every currency's total across all accounts as a bar split by account. Tap a currency, or use the currency filter, to list only the accounts holding it. When a fixed deposit matures, the money is added to the matching currency in the payout account. If that account doesn't hold the currency yet, a new balance line is created, with no conversion. Older single-currency accounts are converted automatically.

### Platforms & regions

Every asset and loan has a **Platform** (HSBC HK, ZA Bank, Futu, Monzo, Trading 212, Nationwide…). The **Platforms** page shows cash, investments, deposits and debts per platform. Tap a platform to open its own page, with totals and every account, deposit, holding and loan on it, each tappable to edit. Add new items to that platform from there, or rename it and set its region. You can give each platform a **region** (e.g. Hong Kong, United Kingdom) to see totals by country. Tap a region to see its totals and every platform in it. Regions are guessed from currency until you set them. You can also filter any list by platform, or rename a platform everywhere at once.

### Analysing your cash flow

The Cash Flow page has three tabs: **Overview** (the plan and month by month), **Cards & spending** (cards and statements, latest 3 months with "Show all") and **Items** (every income, bill, subscription, saving and transfer in folding groups; one-offs and paused items start folded). Overview starts with:

**Months tab:** pick any month (‹ › or the list) to see what it included: Income on the left and spending on the right on a computer (one column on a phone), each line biggest first with its share and its change since the month before, card statements, fixed bills and loan repayments, one-offs, left over, and the payments you confirmed. Above it: income, spent, left over and savings rate with ▲▼ against the month before; below it, what changed since then and the year so far. Tap a month in Month by month to open it here. October 2026 onwards is listed even without a card statement. Months saved before 2 Nov 2026 are rebuilt from your items (marked so); from then on each month keeps its own item list.

**Correcting past months:** tap a line in a month to change it **for that month only** (e.g. electricity was HK$750 that month; Reset puts it back), or open the item. Changing an item's amount asks whether it's **new from now on** or **was wrong — correct it from a month**, with a preview of what changes. Changing a past card statement updates that month's card spending automatically (an account balance you already confirmed a payment from isn't moved).

- **Where your income goes:** one bar splitting a typical month's income into bank bills, card spending, loan repayments and planned saving, and what's **free** (or how much you're over). Tap any part for the items behind it.
- **Month by month:** income against spending for the months you've recorded card statements, with what was left over. Choose **Last month**, **Quarter** (the default), **6M**, or **By year** (one row per year, covering every recorded month). Income and fixed costs here are your regular amounts **as they were that month**. The app saves them every day, so a pay rise, a new bill or a cancelled subscription doesn't change earlier months. Months from before the app saved them use today's amounts. Each month also adds any extras (from the check-in, or one-off items in Cash Flow). One-off items count only in their own month, never in the regular plan.
- **Fixed costs:** regular commitments (bills, subscriptions, loan repayments, however they're paid) as a share of income. Tap it to compare with your flexible card spending.
- **Interest counts as income,** averaged per month the same way yearly and quarterly bills are (a HK$1,200 yearly bill counts as HK$100/mo). Fixed deposit and saver interest is shown on its own line, separate from regular income. A deposit set to renew keeps its interest, so that part also counts as saving. If you've entered a saver's interest yourself as an income item (linked to that account, with "interest" in its name), it isn't added twice.
- **Rent counts once.** A property's monthly rent is income automatically, both in Cash Flow and in passive income, so you don't need to add it in Cash Flow too. If you already have it there (same currency and amount, monthly), it's counted only once. Tap "Not the same" if that's wrong, or choose in the income item's form whether it's a property's rent. If the income item has a start or end date or amount changes, the property's rent follows them (e.g. rent starting next month isn't counted this month).
- **Rent on a property is one record with Cash Flow.** Type the monthly rent in the property's form and its rent options appear underneath: when the rent starts and ends, rent changes (e.g. a rise at renewal), and the account it's paid into. Saving creates (or updates) one income item in Cash Flow, so you can edit it from either page. If you'd already added the rent in Cash Flow, pick that item in "Rent item in Cash Flow" so it stays one record. Clearing the rent ends the item (kept under Ended, ready to restart for the next tenant).
- **Dividends:** give a stock or ETF its dividend per share or its yield. The yearly amount is averaged per month into income and passive income, and shows on the Stocks page. If it's reinvested (DRIP or an accumulating fund), it also counts as saving.
- **Start and end dates (optional):** give an item a **Starts** date and it isn't counted in any month before it (e.g. a new job's salary from next month). Give it an **Ends** date and it stops counting after that month. Left empty, an item counts from now and keeps going. About a week before an item ends, **Needs attention** asks whether to extend it (+1 month, +6 months, +1 year, a date, or no end) or let it end; the payment box asks too when you confirm its last payment.
- **Amount changes:** in an item's form, tap **+ Change amount** to give a new amount and the date it starts (e.g. Netflix HK$93 → HK$98 from 1 Dec). Earlier months keep the old amount. When a payment you confirm is a different amount, choose **Just this time** or **From now on**.
- **Ended items are kept** in a folded **Ended** group under Items. Tap **Restart** to use one again: its form opens filled in, starting today with no end. **End now** in an item's form ends it today. **Coming up** on the Overview lists what starts, changes or ends in the next 12 months.
- **Loan repayments** from Debts are counted in spending automatically. If a bill is the same payment (same currency and amount), it's counted once. Tap "Not the same" if that's wrong, or link a bill to a loan in its form.
- **Matches the app guessed** (rent, a regular saver payment, a loan repayment entered again as an income, saving or bill item) show as notes. Tap **Yes, same** to link them, or **Not the same** to keep them separate. Either way the note goes away, and you can change it later in the item's form.

### Extras and regular transfers

- **+ Extra / one-off** (top of Cash Flow, or the **+** button) opens a one-off item: a bonus, tax refund or big purchase. It counts in its own month only.
- **Regular transfers between your own accounts:** choose the type **Transfer between my accounts** and pick a **From** and an **Into** account, e.g. HK$5,000 from HSBC to Trading 212 every month. Not counted as income or spending.
- **Saving into another account:** a **Saving / investing** item linked to an account can also have an **Into** account, e.g. HK$8,000 from HSBC to Futu cash. It counts as saving in the plan.
- **Confirming:** both kinds are confirmed in the payment box like other payments. The money leaves one account and arrives in the other, so your net worth stays the same. If the destination holds another currency, you enter what arrived. Undo reverses both sides.

### Credit cards

On the Cash Flow page, **Credit cards & monthly spending** keeps your cards and their statements together:

- Add each card once: name, bank, billing currency, **payment due day** and the account that usually pays it.
- Record each month's statement (**+ Statement**, or in the monthly check-in). Its due date fills in from the card's due day.
- Unpaid bills appear in **Next 7 days** and the **Debts** card on Home (overdue ones at the top) and count as **debt** until you confirm they're paid.
- On the due date you're asked to confirm the payment: it's deducted from the paying account, or just marked paid if no account is linked. Each card's page also has a **Pay** button.
- The Cash Flow page shows its summary boxes, cards & spending and categories first; the full list of income, bills and subscriptions is at the bottom (with a jump link).

### Credit-card spending without double counting

If most of your spending goes on a credit card, record each month's statement total under **Cash Flow → Actual monthly spending** (or the **+** button). Tick **"Paid by credit card"** on fixed bills and subscriptions that are charged to the card. Your monthly spending is then:

> average of your last 3 recorded months + fixed bills **not** paid by card

so things like Netflix on the card aren't counted twice.

On the Cash Flow page, tap any box (income, spending, left over, fixed bills, subscriptions, planned saving) or a category bar to see the items behind it. Tap an item to edit it. When last month's spending hasn't been recorded yet, the dashboard reminds you.

### Buying and selling

Tap **Buy** or **Sell** on a holding, or **Buy / sell** at the top of the Stocks or Crypto page (which can also buy something new). Enter the quantity, price, fee and date, and pick the cash account. The broker's own cash account is picked for you. If the broker doesn't have one yet, the default is **+ New "<broker> cash" account**, created when you save, so the money from a sale has somewhere to go. Choose "None" to only record the shares.

- **Buying:** the cost comes out of the cash account and is added to the average cost, fee included. 10 shares at $100 plus 10 more at $150 gives 20 at an average of $125.
- **Selling:** the money goes into the cash account. The average cost of what's left stays the same. The profit is recorded: 5 sold at $700 with an average cost of $100 makes $3,000. Selling everything can remove the holding.
- **Different currency:** if the cash account holds another currency (e.g. GBP cash buying a USD stock), the amount is filled in at today's rate. Change it to what the broker actually charged.
- **Not enough cash:** pick an account to **top up from** and which of its balances (e.g. HSBC One's HKD). Enter the **amount sent** and the **amount received** at the broker's rate. Leave either blank to use today's rate, or both to top up exactly what's missing. It's recorded as a transfer into the broker's cash first, then the buy.
- **Mistakes show early:** the summary shows the cost in your cash account's currency too, and warns in red as soon as any account would go below zero.
- **Realised profit** this year shows as a box on the Stocks and Crypto pages. Tap it to see each sale. Trades also appear in the cash account's activity.

Net worth only changes by the fee, because the money just moves between the holding and the cash.

**Low-balance warning:** a transfer, buy or confirmed payment that would leave an account below zero in the app asks first. You can update the balance, or go ahead if the real balance is higher than the app shows.

### Cost method: average or diluted

**Settings → Stock cost method** chooses how a holding's cost is shown:
- **Average cost** (the default): a sale keeps the average cost of what's left, and its profit shows as **realised profit**.
- **Diluted**, like Futu and moomoo: the profit from sales lowers the cost of what's left. It can go below zero, e.g. 10 bought at $10 and 5 sold at $22 leaves 5 at **−$2** each.

The total profit is the same either way. Only how it's shown changes, so you can switch any time, and each holding can override the setting in its form.

A profit % needs a positive cost. When the cost is zero or negative, it shows **—**, and the total % on Stocks and Home is worked out from holdings that have a cost. On a phone, the **±** button next to an amount makes it negative, since phone number pads have no minus key.

### Dividends and splits

Tap **Dividend / split** on a stock:
- **Dividend received:** enter the amount. It's paid into the broker's cash (in that account's currency, if different). Tick **Reinvested** and enter the shares bought: the dividend becomes their cost, and nothing goes into cash. The **Dividends / yr** box shows what you've received this year next to what's expected.
- **Split / consolidation:** enter new shares per old share (2 for 2-for-1, 0.1 for 1-for-10). Quantity, average cost and price are adjusted, and the value doesn't change.

### Search and reports

- **Search** (⌕ at the top) finds accounts, holdings, deposits, bills, income, cards, statements and platforms as you type.
- **Reports & export** (in the menu) shows a year in figures:
  - net worth at the start and now
  - realised profit, dividends received, money invested and deposit interest
  - the year's cash flow, the same figures as Month by month

  It also downloads CSV files that open in Excel: the year report, activity & trades, account balances, holdings, income/bills/savings, card statements, and everything you own & owe today.

### Cash in your investment accounts

If part of a broker or exchange account is uninvested cash, add it with **+ Cash** in the **By account** section of the Stocks (or Crypto) page. This creates a multi-currency account of type **Brokerage cash** on that platform. Each broker then shows *invested + cash = total*. The cash counts as cash in your net worth and appears under the broker on the Platforms page.

### Home

- **Greeting** by time of day ("Good morning, Alex"; set your name in Settings), with today's date and a live clock showing your time zone (e.g. `Wed 28 Oct 2026 · 14:05:09 (GMT+8)`)
- **Net worth** with its change over the chosen period (1W, 1M, 3M, 1Y or All) and a line chart; hover or touch it to see any day. Underneath: today's market move and **interest earned today**, ticking every second
- **Needs attention:** one row lists what to do: payments to confirm, the check-in, values due for an update, deposits that matured. The icon turns red when something is overdue. Tap it to see them all.
- **Assets:** the total, one bar split by category with each category's share, and a table. Tap a category to open its accounts and holdings, each with its share, value and change over the last 30 days (with a small chart). The 30-day column appears once there are a couple of days of history.
- **Debts** in the same style: loans (going down shows green) and card bills not yet paid (with their due date), plus Debt-to-Asset
- Summary boxes. **Tap any box with a ›** (P&L, cash flow, savings rate, passive income, runway, subscriptions, interest today) to see what's inside it, with links to edit each item
- **By region & platform** (top 5), **Next 7 days** (bills, pay days, deposit maturities, property updates; the first 5, with See all) and **Goals**. Amounts in Next 7 days show in their own currency with the converted amount underneath; tap a row to open it, and if it's due or overdue the payment box opens.

On a computer, the menu is a column of icons on the left (hover for names). The **side panel** button in the top bar opens a panel beside the page (hidden unless you turn it on; remembered on that device). It shows **Today**: the clock, markets today with your biggest movers, interest earned today, what's due today and tomorrow, and Needs attention. With it open, **click any account, holding, deposit, property, debt, bill or card** to see its details there: value and 30-day trend, everything its list shows, recent activity, and buttons (Buy / Sell, Edit, End now…). "‹ Today" goes back.

### Forecast (Goals page)

Projects your net worth (All or Liquid) 5, 10 or 20 years ahead from your current monthly Left Over: a middle line with a cautious-to-good range (investment growth ±4 points, property ±2), figures for 1, 5 and 10 years, and your net-worth goals marked where the forecast reaches them. Each goal (net worth, cash, investments or fixed deposits) shows its forecast date, early or late against its target date — also on Home. **What if** sliders try saving more or less each month and different investment growth (not saved). **Assumptions** (saved and synced): how much of your saving is invested, investment and property growth (price only — interest, dividends and rent are already in your Left Over), and inflation, with an option to show today's money. Loans are paid down on their schedules. It's a projection from your current pace, not a prediction.

### Target mix (Goals page)

Set what % of your assets you'd like in each area: Cash & Bank, Stocks & ETFs, Crypto, Fixed Deposits, Other Assets, and Property if you switch on **Include property** (off by default). The targets must add up to 100%. Goals then shows each area's current share against its target, whether it's on target (within ±5 points by default, adjustable), how much to add or how much it's over, suggested moves to rebalance, and how to split this month's surplus to get closer without selling. Shares use your assets in your base currency; debts aren't counted.

### Trade history

On Stocks and Crypto, the **History** button opens every buy, sell, dividend and split, grouped by month, newest first — including holdings you've sold out of or deleted (marked "no longer held"). Filter by platform and by type; boxes at the top total what you bought and sold, the realised profit and dividends for what's listed.

### What changed (Home)

Splits your net worth change for **this month** or **last month** into its causes: markets (stocks & crypto), property & other asset values, debt paid down, interest earned (estimated), currency moves, and saved, spent & other. The lines always add up to the change; buying something new moves money between lines rather than counting as a gain. Markets is tracked from 31 Oct 2026 and currency moves from 2 Nov 2026; until a period has them, they're included in "saved, spent & other".

### Liquid net worth

The **All / Liquid** switch on the Net Worth card shows your net worth without property and other assets, and without the loans secured on them (mortgages and car loans automatically). Tick **Count it in liquid net worth** on an other asset you could sell quickly (e.g. gold), or change **In liquid net worth** on a loan. The chart and What changed follow the switch; liquid history starts 28 Oct 2026. Home's Goals box also shows your **target mix** status.

### Ticker currency

When you add a stock, its **trading currency** is filled in from the ticker (LLY → USD, 0700.HK → HKD, VUSA.L → GBP), because that's the currency its live price comes in. If you choose a different one, the form warns you, and a saved holding with a mismatch shows **Check currency** on Stocks. You can still pay from a balance in another currency: in Buy / Sell choose the cash account's balance (e.g. GBP) and the amount the broker charged.

### Platform lock

Each platform has a 🔒 lock (on the Platforms list and on its page). A locked platform stays — with its name and region — even when nothing is held there any more, so selling your last stock doesn't make it disappear. Platforms are locked by default; unlock one to let it go once it's empty.

### Charts on Stocks and Crypto

At the top of Stocks & ETFs and of Crypto, a chart like the net worth one shows the **Value** of those holdings (the default) or their **Profit**: what they've gained (value minus cost) plus profit already taken by selling, so buying or selling doesn't move that line. Pick 1W, 1M, 3M, 1Y or All; hover or touch the line for any day. Value history starts from 28 Oct 2026 and profit history from 31 Oct 2026, one point a day.

### Change or delete a trade

**History** (Stocks & ETFs or Crypto → History) lists every trade. Use **‹ month ›** to look at one month (the totals follow it) and the platform and type filters to narrow it down. It opens **locked**: tap a trade to see how it has done since: a buy against today's price, a sale against what the shares would be worth if you'd kept them, a dividend as a % of what you paid (and over 12 months). Later splits are allowed for.

Typed a wrong price, quantity, fee, date or cash account? Unlock History (🔒), then tap **Edit** next to the trade (or tap it in a holding's or account's activity). You can also move its cash to another account, or to none: the old account gets the money back and the new one is changed instead (in another currency, enter what the broker charged or leave it blank for today's rate). Before you save, the window shows what changes.
- **Save changes:** MoneyMonkey works the holding out again from that trade on: the average cost, the profit on later sales, and the cash the trade moved. Anything you changed by hand on the holding since is kept.
- **Delete:** reverses the trade. A holding removed by a sale you delete comes back (stocks).
- It won't save a change that would make a later sale sell more than you held.
- A top-up made with the buy is a separate transfer and stays as it is. Past daily snapshots aren't redrawn.
- Both can be undone straight after.

### Undo a trade

After recording a buy, sale, dividend or split, the message has an **Undo** button for 5 seconds. It puts everything back — including a holding the sale removed, the cash balance and the trade record.

### Missing card statements in the check-in

The monthly check-in also lists earlier months (up to 3 per card) that have no card statement. Enter an amount to fill it in; these old statements are saved as already paid, so they don't show as bills to pay.

### Subscriptions audit

Cash Flow → Overview shows your subscriptions' yearly total and the biggest few; **Subscriptions** lists every one by what it costs a year, with price rises (and ones coming up), how it's paid and the next payment. Every 3 months the app asks whether you still use each one (Needs attention): **Still using it**, or **Cancelled — end it** (kept under Ended, ready to restart). It also totals what price rises added this year and what cancelling saved.

### Exchange-rate alerts

Settings → **Exchange-rate alerts**: e.g. "1 GBP at or above 10.50 HKD". The app checks them whenever it opens (Needs attention, with Transfer and Done). For a phone notification even when the app is closed, a scheduled job on GitHub (`.github/workflows/fx-alerts.yml`, every 30 minutes) checks live rates and sends one notification through **ntfy** each time a rate crosses your target. Set up once (the page has copy buttons): subscribe to your topic in the ntfy app, add the `NTFY_TOPIC` and `ALERTS_GIST` repository secrets, and enable Actions. The job reads only `moneymonkey-alerts.json` in your sync Gist — currency pairs and target rates; your money data stays encrypted. GitHub pauses scheduled jobs after 60 days without repository changes; Run workflow starts it again.

### Data health check

Settings → **Data health check** looks for things in your data that may be making your numbers wrong, each with a button to fix it: a stock whose currency doesn't match where its ticker trades, an income item that looks like a property's rent but isn't linked (so it may be counted twice), and a linked bill or income with payments unconfirmed for over 45 days (maybe cancelled). It also lists past months without a card statement and long gaps in your daily history, and shows how much of the browser's storage (about 5 MB) your data uses — warning from 70%. If anything may affect your numbers, Needs attention on Home says so.

To stay small, each item's daily value is kept for 90 days, then one per month; a typical user stays around 0.5 MB after 5 years. Every update is tested against 5 years of heavy use.

### Sort any list

Tap a column heading in a list (Stocks, Crypto, Cash & Bank, Fixed Deposits, Property, Other Assets, Debts, Cash Flow items, Platforms) to sort by it: high to low, tap again for low to high, a third time for your own order again. On a phone, use the **Sort** menu above the list. Amounts in different currencies are compared in your base currency. The sort is remembered for each list on that device.

### Arrange each page

Tap the **⠿ Edit layout** button in a page's header:
- **Move a box:** drag its handle (works on a phone too; the page scrolls when you drag near the edge), or use the up/down arrows. On Home every box moves: net worth, Needs attention, Assets, Debts, the summary boxes, region & platform, Next 7 days and Goals.
- **Hide** boxes you don't need. They stay visible, faded, while you edit, so you can bring them back.
- **Pin to Home:** any box from Home, Cash Flow, Cash & Bank, Stocks, Crypto, Fixed deposits, Property, Other assets or Debts. Pinned boxes show in a row above the summary boxes on Home.
- **Accounts, holdings and other items** in a list (Cash & Bank, Stocks, Crypto, Fixed deposits, Property, Other assets, Debts) can be put in your own order too, and pinned to Home. A pinned item shows its name and value, and tapping it opens it. Platforms on the Platforms page can be put in your own order too.

**Reset** puts a page back to its usual layout. Your layout syncs to your other devices.

### Tappable boxes on other pages

Boxes with a › open what's behind them:

- **Stocks / Crypto:** profit/loss (biggest gains first), today's moves (biggest first), uninvested cash per broker, and dividends per year (paid out vs reinvested).
- **Fixed deposits:** interest so far per deposit, and every maturity date in order.
- **Card page:** "Owed now" lists the unpaid bills, each with a Pay button.
- **Platform and region pages:** cash, fixed deposits, investments, property and debts, item by item.

Boxes that would only repeat the list underneath (like "Total") stay as they are.

## Use it on your phone (and every other device)

### 1. Host it (free) with GitHub Pages

Repo → **Settings → Pages** → *Deploy from a branch* → pick the branch and `/ (root)` → Save. After a minute it's live at `https://<your-username>.github.io/moneymonkey/`.

> GitHub Pages needs a **public** repo on a free plan. That's fine: the repo only contains the app's code, never your financial data.

### 2. Install it like an app

- **iPhone:** open the link in Safari → Share → **Add to Home Screen**
- **Android:** open it in Chrome → menu → **Install app**

It opens full-screen with a bottom tab bar and works offline.

### 3. Turn on sync

In **Settings & Sync → Set up sync**:

1. [Create a GitHub token](https://github.com/settings/tokens/new?scopes=gist&description=MoneyMonkey%20sync) with only the **gist** box ticked (it's pre-selected).
2. Paste it and choose a passphrase.
3. Do the same on your other devices with the **same passphrase**. Your data appears automatically.

How it works:
- Your data is **encrypted on the device** (AES-256-GCM, key derived from your passphrase with PBKDF2-SHA256, 310,000 rounds) and stored in a **secret gist** in your GitHub account. GitHub only ever sees scrambled text, and the passphrase never leaves your devices.
- Sync runs when you change something, when you open the app, and every 2 minutes. Each device keeps a full copy, so it works offline and catches up later.
- Edits are merged item by item. If you change your HSBC balance on your phone and add a stock on your laptop, both changes are kept. If the same item is edited on two devices, the later edit wins.
- **If you forget the passphrase, nobody (including GitHub) can decrypt the synced copy.** Your devices still have their own copies, so export a backup now and then.
- The token and passphrase are stored only on the device (you can choose not to remember the passphrase). They are never included in backups or in the gist.

## Live prices

- **Stocks:** paste a free [Finnhub API key](https://finnhub.io/register) in Settings (it syncs to your other devices). The free plan mainly covers US listings. For tickers it doesn't cover (e.g. many `.HK` or `.L` listings), set **Price source → Manual price** and update the price yourself.
- **Crypto:** CoinGecko ids, such as `bitcoin` or `ethereum`. No key needed.
- **Exchange rates:** open.er-api.com, with frankfurter.app as a fallback. No key needed.

Prices refresh every 60 seconds by default and whenever you return to the app.

## How the numbers are calculated

- **Fixed deposits:** simple interest `P × r × days/365`, or compound `P × (1 + r/n)^(n × years)`, accrued daily and capped at maturity. If you enter the total interest instead of a rate, the matching annual rate is solved for. At maturity, "move to cash" adds the maturity value to the chosen account (converting currency if needed), or to an automatic "‹bank› cash" account. "Renew" starts a new deposit with the matured amount on the same term and rate.
- **Amortizing loans:** standard annuity balance after *k* monthly payments, `B = P(1+i)^k − PMT((1+i)^k − 1)/i`.
- **Cash flow:** weekly × 52/12, every-2-weeks × 26/12, quarterly ÷ 3, yearly ÷ 12.
- **Spending:** recorded monthly spending (3 most recent months averaged) + fixed bills not paid by card. Without any records, the estimate from your bills is used.
- **Savings rate:** (income − spending) ÷ income.

## Development

```
npm test          # unit tests: money math, deposits, platforms, spending, sync merge & encryption
npm run test:e2e  # browser tests on demo data (needs Playwright + Chromium)
npm start       # serve on http://localhost:8080
```

| File | Purpose |
|---|---|
| `index.html` | App shell |
| `css/styles.css` | Styles: light/dark tokens, phone layout |
| `js/calc.js` | Pure calculations (unit-tested) |
| `js/sync.js` | Encryption, item-level merge, GitHub Gist API |
| `js/prices.js` | FX, stock and crypto price fetching |
| `js/charts.js` | Dependency-free SVG charts |
| `js/icons.js` | Line icons |
| `js/app/*.js` | The app, one file per area, loaded in order and sharing one scope: `00-core` (state, formatting) · `01-sections` (forms & columns) · `02-dashboard` · `03-lists` (lists, accounts, platforms) · `04-cashflow` · `05-trading` · `06-reports` (reports, search, goals, settings) · `07-forms` (forms & breakdowns) · `08-payments` (payments, check-in, transfers) · `09-data` (prices & sync) · `10-ui` (menus, demo) · `11-main` (events & start-up) |
| `sw.js`, `manifest.webmanifest`, `icons/` | Installable app + offline support |
| `tests/` | Tests |
