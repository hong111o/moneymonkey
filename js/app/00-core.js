/*
 * MoneyMonkey — UI, state, live prices and sync.
 * Data lives in this browser's localStorage and, if sync is set up, in an encrypted secret
 * GitHub Gist. Price APIs only ever see ticker symbols / coin ids / your base currency.
 */
// The js/app/*.js files are loaded in order as plain scripts and share one scope (see index.html).
'use strict';


const { Calc, Charts, Prices, Sync } = window;
const STORE_KEY = 'moneymonkey.v1';
const SYNC_KEY = 'moneymonkey.sync';
const PROMPT_KEY = 'moneymonkey.prompted'; // last day the confirm / check-in box popped up on this device
const HISTORY_MAX = 3650;
const FX_MAX_AGE_MS = 60 * 60 * 1000;
const SYNC_INTERVAL_MS = 2 * 60 * 1000;
const LIST_SECTIONS = ['accounts', 'stocks', 'crypto', 'deposits', 'properties', 'others', 'liabilities', 'cashflows', 'spending', 'cards', 'goals'];
const PLATFORM_SECTIONS = ['accounts', 'stocks', 'crypto', 'deposits', 'properties', 'others', 'liabilities'];

const todayISO = () => Calc.toISO(new Date());
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel, el = document) => el.querySelector(sel);
const round2 = (v) => Math.round(v * 100) / 100;

// ===================================================================== state

function defaultState() {
  return {
    version: 2,
    settings: { baseCurrency: 'USD', finnhubKey: '', refreshSec: 60, theme: 'auto', privacy: false, checkinDay: 1 },
    settingsMt: 0,
    accounts: [], stocks: [], crypto: [], deposits: [], properties: [], others: [], liabilities: [], cashflows: [], spending: [], cards: [], goals: [],
    activity: [], trades: [], everyday: [],
    platformMeta: {},
    deleted: {},
    history: [],
    fx: { base: 'USD', rates: { USD: 1 }, updatedAt: null },
    pricesUpdatedAt: null,
  };
}

function normalize(raw) {
  const d = defaultState();
  const s = { ...d, ...(raw || {}) };
  s.settings = { ...d.settings, ...(raw && raw.settings) };
  for (const k of [...LIST_SECTIONS, 'activity', 'history', 'trades', 'everyday']) if (!Array.isArray(s[k])) s[k] = [];
  for (const k of ['platformMeta', 'deleted']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  if (!s.fx || !s.fx.rates) s.fx = d.fx;
  Calc.migratePlatforms(s);
  Calc.migrateAccounts(s);
  Calc.linkDeposits(s);
  Calc.linkCards(s);
  s.version = 2;
  return s;
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return normalize(raw ? JSON.parse(raw) : null);
  } catch (e) {
    return defaultState();
  }
}

// Saving writes all your data at once, so several saves in the same moment (one edit can save
// a few times) are combined into one, written straight after. Leaving the page writes at once.
let savePending = false;
function save() {
  if (savePending) return;
  savePending = true;
  queueMicrotask(saveNow);
}
function saveNow() {
  savePending = false;
  try {
    const json = JSON.stringify(state);
    localStorage.setItem(STORE_KEY, json);
    storageUsed = json.length;
  } catch (e) {
    toast('Could not save — browser storage is unavailable or full. Export a backup in Settings, then check Settings → Data health.', 'error');
  }
}
window.addEventListener('pagehide', () => { if (savePending) saveNow(); });
// About how much of the browser's storage your data uses (most phones allow about 5 MB).
const STORAGE_LIMIT = 5 * 1024 * 1024;
let storageUsed = (() => { try { return (localStorage.getItem(STORE_KEY) || '').length; } catch (e) { return 0; } })();

let state = load();

// Sync credentials are kept apart from the data so they never end up in backups or in the gist.
function loadSyncCfg() {
  try { return JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch (e) { return {}; }
}
function saveSyncCfg() {
  const toStore = { ...syncCfg };
  if (!toStore.remember) delete toStore.passphrase;
  try { localStorage.setItem(SYNC_KEY, JSON.stringify(toStore)); } catch (e) { /* storage unavailable */ }
}
let syncCfg = loadSyncCfg();
let sessionPass = syncCfg.passphrase || '';

// ================================================================ formatting

const base = () => state.settings.baseCurrency;
const hidden = () => state.settings.privacy;

function money(v, cur = base(), dp = 2) {
  if (hidden()) return '••••••';
  if (v == null || !isFinite(v)) return '—';
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: cur, minimumFractionDigits: dp, maximumFractionDigits: dp }).format(v);
  } catch (e) {
    return `${cur} ${(+v).toFixed(dp)}`;
  }
}

function signed(v, cur = base(), dp = 2) {
  if (hidden()) return '<span>••••••</span>';
  if (!isFinite(v)) return '—';
  const cls = v > 0.005 ? 'pos' : v < -0.005 ? 'neg' : '';
  const arrow = v > 0.005 ? '▲ ' : v < -0.005 ? '▼ ' : '';
  return `<span class="${cls}">${arrow}${money(Math.abs(v), cur, dp)}</span>`;
}

function pct(v, withSign = true) {
  if (v == null || !isFinite(v)) return '—';
  const s = (v * 100).toFixed(1) + '%';
  if (!withSign) return s;
  const cls = v > 0.00005 ? 'pos' : v < -0.00005 ? 'neg' : '';
  return `<span class="${cls}">${v > 0 ? '+' : ''}${s}</span>`;
}

// Phone number pads have no minus key: a ± button next to fields that can be negative flips the sign.
const pmWrap = (input) => `<span class="pm-wrap">${input}<button type="button" class="btn pm" data-pm aria-label="Switch between positive and negative" title="Positive / negative">±</button></span>`;
const COST_METHODS = [['average', 'Average cost'], ['diluted', 'Diluted — like Futu / moomoo']];
// A holding's own choice, or "use the setting" (shows which one that is).
const COST_METHODS_FIELD = () => [{ value: '', label: `Use the setting (${labelOf(opt(COST_METHODS), state.settings.costMethod || 'average')})` }, ...opt(COST_METHODS)];
// A holding's value and profit, with its cost shown by the chosen cost method (average / diluted).
const hv = (h) => Calc.holdingView(state, h);
const num = (v, dp = 4) => (v == null || !isFinite(v) ? '—' : (+v).toLocaleString(undefined, { maximumFractionDigits: dp }));
const toBase = (amt, cur) => {
  const v = Calc.convert(+amt || 0, cur || base(), base(), state.fx);
  return isFinite(v) ? v : NaN;
};
// One date style everywhere: "28 Oct 2026".
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (iso) => {
  const d = Calc.parseDate(iso);
  return d ? `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : '—';
};
const ago = (iso) => {
  if (!iso) return 'never';
  const s = Math.round((Date.now() - new Date(iso)) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
};
const opt = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const labelOf = (options, v) => (options.find((o) => o.value === v) || {}).label || v || '';
const lastMonth = () => Calc.toISO(Calc.addMonths(new Date(), -1)).slice(0, 7);
const fmtMonth = (ym) => {
  const d = Calc.parseDate(`${ym}-01`);
  return d ? `${MONTHS[d.getMonth()]} ${d.getFullYear()}` : ym;
};
// Amount column for a group of bars, as wide as its longest amount, so every row lines up
// (keeping bar lengths comparable) and long numbers never spill out of the card.
const barValueWidth = (texts) => `--val-w:${Math.max(6, ...texts.map((t) => String(t).replace(/<[^>]*>/g, '').length)) + 2}ch`;
const icon = (name, cls) => Icons.svg(name, cls);
const plural = (n, word, many) => `${n} ${n === 1 ? word : many || `${word}s`}`;

// "12 months", "3 months 5 days", "45 days"
function termText(v) {
  const m = v.termMonths;
  const rest = Calc.daysBetween(Calc.toISO(Calc.addMonths(Calc.parseDate(v.startDate), m)), v.maturityDate);
  if (!m) return plural(v.termDays, 'day');
  return rest > 0 ? `${plural(m, 'month')} ${plural(rest, 'day')}` : plural(m, 'month');
}

// ============================================================ field options

const FREQ = opt([['weekly', 'Weekly'], ['biweekly', 'Every 2 weeks'], ['monthly', 'Monthly'], ['quarterly', 'Quarterly'], ['semiannually', 'Every 6 months'], ['yearly', 'Yearly'], ['once', 'One-off']]);
const COMPOUNDING = opt([['simple', 'Simple / paid at maturity'], ['monthly', 'Compounded monthly'], ['quarterly', 'Compounded quarterly'], ['semiannually', 'Compounded semi-annually'], ['annually', 'Compounded annually']]);
const FLOW_KINDS = opt([['income', 'Income'], ['expense', 'Expense'], ['subscription', 'Subscription'], ['saving', 'Saving / investing'], ['transfer', 'Transfer between my accounts']]);
const ACCOUNT_TYPES = opt([['savings', 'Savings'], ['saver', 'Saver (earns interest)'], ['current', 'Current / checking'], ['brokerage', 'Brokerage cash (uninvested)'], ['ewallet', 'E-wallet'], ['cash', 'Cash on hand'], ['moneymarket', 'Money market'], ['other', 'Other']]);
const OTHER_CATS = opt([['vehicle', 'Vehicle'], ['gold', 'Gold / precious metals'], ['retirement', 'Retirement / pension (MPF, SIPP…)'], ['insurance', 'Insurance cash value'], ['business', 'Business stake'], ['receivable', 'Money owed to me'], ['collectible', 'Collectibles'], ['other', 'Other']]);
const LOAN_TYPES = opt([['mortgage', 'Mortgage'], ['car', 'Car loan'], ['personal', 'Personal loan'], ['credit', 'Credit card'], ['student', 'Student loan'], ['other', 'Other']]);
const ON_MATURITY = opt([['cash', 'Move capital + interest to cash'], ['renew', 'Renew automatically (same term & rate)'], ['keep', 'Do nothing — I’ll update it myself']]);
const EVENT_LABELS = { transfer: 'Transfer', income: 'Income', expense: 'Expense', subscription: 'Subscription', saving: 'Saving', deposit: 'Deposit', property: 'Property', card: 'Card bill', saver: 'Saver' };
const CATEGORY_COLORS = { cash: 'var(--series-1)', stocks: 'var(--series-2)', crypto: 'var(--series-3)', deposits: 'var(--series-4)', property: 'var(--series-5)', other: 'var(--series-6)' };
const CATEGORY_LABELS = { cash: 'Cash & Bank', stocks: 'Stocks & ETFs', crypto: 'Crypto', deposits: 'Fixed Deposits', property: 'Property', other: 'Other Assets' };
const CATEGORY_VIEW = { cash: 'accounts', stocks: 'stocks', crypto: 'crypto', deposits: 'deposits', property: 'properties', other: 'others' };
const PLATFORM_SUGGESTIONS = [
  'HSBC HK', 'Hang Seng Bank', 'Bank of China (HK)', 'Standard Chartered HK', 'ZA Bank', 'Mox', 'Futu / moomoo', 'Interactive Brokers', 'Tiger Brokers', 'MPF',
  'HSBC UK', 'Barclays', 'Lloyds', 'NatWest', 'Monzo', 'Starling', 'Chase UK', 'Revolut', 'Wise', 'Trading 212', 'Hargreaves Lansdown', 'Vanguard UK', 'AJ Bell', 'Freetrade', 'NS&I Premium Bonds',
];
const REGION_SUGGESTIONS = ['Hong Kong', 'United Kingdom', 'United States', 'Singapore', 'Mainland China', 'Eurozone', 'Japan', 'Australia', 'Canada', 'Taiwan', 'Malaysia', 'Global'];

const currencyField = { key: 'currency', label: 'Currency', type: 'currency', default: () => base() };
const platformField = (label, placeholder, extra = {}) => ({ key: 'platform', label, list: 'platform-list', placeholder, ...extra });
// NaN when a non-zero balance has no exchange rate yet, so we never show a misleading total.
const accountTotal = (a) => Calc.accountBalances(a).reduce((t, b) => { const v = Calc.balanceValue(b, todayISO()).value; return t + (v ? toBase(v, b.currency) : 0); }, 0);
const accountDeposits = (a) => state.deposits.filter((d) => d.accountId === a.id);
const depositsTotal = (deps) => deps.reduce((t, d) => t + (toBase(Calc.depositValue(d, todayISO()).value, d.currency) || 0), 0);
const accountName = (id) => (state.accounts.find((a) => a.id === id) || {}).name || '';
const cardById = (id) => state.cards.find((c) => c.id === id);
// Only ask "is this rent from a property?" for income that could be: already linked, called
// rent, or the same amount as a property's rent.
function looksLikeRent(v) {
  const props = state.properties.filter((p) => +p.monthlyRent > 0);
  if (!props.length) return false;
  if (v.propertyId || (v.rentLink && v.rentLink !== '__none')) return true;
  if (/rent|租/i.test(`${v.name || ''} ${v.category || ''}`)) return true;
  return props.some((p) => Math.abs((+p.monthlyRent || 0) - (+v.amount || 0)) < 0.005);
}
const accountOptions = () => state.accounts.map((a) => ({ value: a.id, label: `${a.name}${a.platform ? ` · ${a.platform}` : ''}` }));
// "due 25 Nov", "paid ✓", "overdue since 25 Oct" for a card statement
function billStatus(e) {
  if (e.paidOn) return 'paid ✓';
  if (!e.dueDate) return '';
  return e.dueDate < todayISO() ? `<span class="warn-text">overdue since ${fmtDate(e.dueDate)}</span>` : `due ${fmtDate(e.dueDate)}`;
}
const currenciesWord = (n) => `${n} ${n === 1 ? 'currency' : 'currencies'}`;
const balanceList = (a) => `<div class="bal-list">${Calc.accountBalances(a).map((b) => `<div><span class="cur-tag">${esc(b.currency)}</span> ${money(Calc.balanceValue(b, todayISO()).value, b.currency)}${+b.rate ? ` <span class="sub">${num(b.rate, 2)}%</span>` : ''}</div>`).join('')}</div>`;
const platformLine = (item, more = '') => [item.platform, more].filter(Boolean).map(esc).join(' · ');

// ---------------------------------------------------------------- a ticker's trading currency

// The currency a stock's live price comes in, from its ticker: US tickers have no suffix
// (LLY, AAPL), others say where they trade (0700.HK, VUSA.L). Unknown suffixes give null.
const TICKER_CURRENCIES = { HK: 'HKD', L: 'GBP', LON: 'GBP', TO: 'CAD', V: 'CAD', AX: 'AUD', SI: 'SGD', T: 'JPY', DE: 'EUR', F: 'EUR', PA: 'EUR', AS: 'EUR', MI: 'EUR', MC: 'EUR', BR: 'EUR', LS: 'EUR', SW: 'CHF', SS: 'CNY', SZ: 'CNY', KS: 'KRW', TW: 'TWD' };
function tickerCurrency(symbol) {
  const s = String(symbol || '').trim().toUpperCase();
  if (!s) return null;
  const m = /\.([A-Z]{1,4})$/.exec(s);
  if (!m) return /^[A-Z][A-Z0-9-]{0,6}$/.test(s) ? 'USD' : null;
  return TICKER_CURRENCIES[m[1]] || null;
}
// A live-priced holding whose currency doesn't match its ticker's market: its price is misread.
const currencyMismatch = (h) => h && h.source !== 'manual' && tickerCurrency(h.symbol) && tickerCurrency(h.symbol) !== String(h.currency || '').toUpperCase() ? tickerCurrency(h.symbol) : null;

// In a stock's form: fill in the currency from the ticker (until you pick one yourself), and warn
// when the chosen currency doesn't match where the ticker trades.
function stockCurrencyHelper(form, v, target) {
  const sym = form.elements.symbol;
  const cur = form.elements.currency;
  if (!sym || !cur) return;
  const guess = tickerCurrency(sym.value);
  if (!target && !sym.value) cur.dataset.auto = '1';
  if (target === cur) delete cur.dataset.auto;
  if (target === sym && guess && (!cur.value.trim() || cur.dataset.auto === '1')) { cur.value = guess; cur.dataset.auto = '1'; }
  const box = cur.closest('[data-field]');
  let warn = box && box.querySelector('.cur-warn');
  const manual = form.elements.source && form.elements.source.value === 'manual';
  const chosen = cur.value.trim().toUpperCase();
  if (box && guess && chosen && chosen !== guess && !manual) {
    if (!warn) { warn = document.createElement('small'); warn.className = 'cur-warn warn-text'; box.appendChild(warn); }
    warn.textContent = `${sym.value.trim().toUpperCase()} trades in ${guess}, and its live price is read as ${guess}. Pick ${guess} — you can still pay from a balance in another currency when you buy.`;
  } else if (warn) warn.remove();
}
