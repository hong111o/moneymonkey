/* MoneyMonkey app — Payment confirmations, monthly check-in and transfers.
 * The js/app/*.js files are loaded in order as plain scripts and share one scope (see index.html). */
'use strict';

// ---------------------------------------------------------------- confirm payments

// Linked bills, income and card bills whose date has arrived. Nothing changes a balance
// until the user taps; "Already included" just marks it as handled.
function reviewPayments(opts = {}) {
  paymentSheet(() => Calc.pendingPayments(state, todayISO()), () => {
    if (opts.thenCheckin && Calc.checkinDue(state, todayISO())) openCheckin();
  });
}

// Converted amount for a payment taken from another currency, at today's rate.
const convertedPay = (amount, from, to) => {
  const v = Calc.convert(+amount || 0, from, to, state.fx);
  return isFinite(v) ? round2(v) : '';
};

// Card bills are named "<card> bill (YYYY-MM)": show the month as words.
const payName = (p) => esc(p.name).replace(/\((\d{4}-\d{2})\)/, (_, m) => `(${fmtMonth(m)})`);

// One box per payment; `getList` is re-read after each tap (another device may have handled one).
// `ui` keeps what the person changed in the box between redraws: another account for a payment
// (`acct`), whether to always use it (`always`), the typed amount (`amt`), open account pickers.
function paymentSheet(getList, onEmpty, ui = { acct: new Map(), always: new Map(), amt: new Map(), open: new Set(), scope: new Map(), extend: [] }) {
  const withUi = (p) => (ui.acct.has(p.key) ? { ...p, accountId: ui.acct.get(p.key) || null } : p);
  const current = () => getList().map(withUi);
  const redraw = () => paymentSheet(getList, onEmpty, ui);
  const list = current();
  if (!list.length) {
    if (dialog().open) dialog().close();
    // The last payment of an item with an end date: ask whether to extend it.
    if (ui.extend.length) return openExtend(ui.extend[0]);
    if (onEmpty) onEmpty();
    return;
  }
  const items = list.map((p) => {
    const acct = state.accounts.find((a) => a.id === p.accountId);
    const confirmedAfter = acct && acct.updatedAt && acct.updatedAt.slice(0, 10) >= p.date;
    // The account doesn't hold the payment's currency: take it from one it does hold.
    const lines = acct ? Calc.accountBalances(acct) : [];
    const fromCur = acct ? Calc.paymentCurrency(acct, p.currency) : p.currency;
    const cross = fromCur !== p.currency ? `<div class="pay-cross">
        <div class="hint">“${esc(acct.name)}” has no ${esc(p.currency)} balance. Enter what the bank ${p.sign > 0 ? 'added' : 'took'} in the account’s currency (filled in at today’s rate).</div>
        <div class="pay-row">
          <select class="pay-from" aria-label="${p.sign > 0 ? 'Into' : 'From'} balance">${lines.map((l) => `<option value="${esc(l.currency)}" ${l.currency === fromCur ? 'selected' : ''}>${p.sign > 0 ? 'Into' : 'From'} ${esc(l.currency)} balance</option>`).join('')}</select>
          <input class="pay-conv" type="number" step="any" inputmode="decimal" value="${convertedPay(p.amount, p.currency, fromCur)}" aria-label="Amount in the account's currency">
        </div>
      </div>` : '';
    const amtInput = `<input class="pay-amt" type="number" step="any" inputmode="decimal" value="${ui.amt.get(p.key) ?? p.amount}" aria-label="Amount in ${esc(p.currency)}">${cross ? `<span class="cur-tag">${esc(p.currency)}</span>` : ''}`;
    const dir = p.sign > 0 ? 'Into' : 'From';
    // "Change": pick another account for this payment (and optionally from now on).
    const picker = ui.open.has(p.key) ? `<div class="pay-row pay-pick">
        <select class="pay-acct" aria-label="${dir} account"><option value="">No account — just mark it</option>${state.accounts.map((a) => `<option value="${esc(a.id)}" ${a.id === p.accountId ? 'selected' : ''}>${dir} ${esc(a.name)}${a.platform ? ` · ${esc(a.platform)}` : ''}</option>`).join('')}</select>
        <label class="check"><input type="checkbox" class="pay-always" ${ui.always.get(p.key) ? 'checked' : ''}> Always ${p.sign > 0 ? 'receive this into' : 'pay this from'} here</label>
      </div>` : '';
    const change = ui.open.has(p.key) ? '' : ` <button type="button" class="linklike" data-pay-change>Change</button>`;
    // A transfer also lands in another account; if that's in another currency, ask what arrived.
    const dest = acct && p.toAccountId ? state.accounts.find((a) => a.id === p.toAccountId) : null;
    const destCur = dest ? Calc.paymentCurrency(dest, p.currency) : null;
    const destLine = dest ? `<div class="sub">→ into <strong>${esc(dest.name)}</strong>${dest.platform ? ` · ${esc(dest.platform)}` : ''}${destCur !== p.currency ? ` · received in ${esc(destCur)}: <input class="pay-recv" data-cur="${esc(destCur)}" type="number" step="any" inputmode="decimal" value="${convertedPay(ui.amt.get(p.key) ?? p.amount, p.currency, destCur)}" aria-label="Amount received in ${esc(destCur)}">` : ''}</div>` : '';
    const buttons = p.type === 'saver'
      ? `${acct ? '<button class="btn primary small" data-pay="apply">Pay in</button>' : ''}<button class="btn small ${acct ? '' : 'primary'}" data-pay="skip">${acct ? 'Already moved' : 'Paid in'}</button><button class="btn small ghost" data-pay="none">Not paid</button>`
      : `${acct ? `<button class="btn primary small" data-pay="apply">${p.sign > 0 ? 'Add' : 'Deduct'}</button>` : ''}<button class="btn small ${acct ? '' : 'primary'}" data-pay="skip">${acct ? 'Already included' : p.type === 'card' ? 'Mark paid' : 'Dismiss'}</button>`;
    return `<div class="pay-item" data-key="${esc(p.key)}" data-cur="${esc(p.currency)}">
      <div class="pay-head"><span class="badge ${p.sign > 0 ? 'kind-income' : 'kind-expense'}">${p.sign > 0 ? 'In' : 'Out'}</span><strong class="grow">${payName(p)}</strong><span class="sub">${fmtDate(p.date)}</span></div>
      <div class="sub">${acct ? `${dir} <strong>${esc(acct.name)}</strong>${acct.platform ? ` · ${esc(acct.platform)}` : ''}${p.type === 'saver' ? ' into the saver' : ''}` : p.accountId ? 'From <span class="warn-text">an account that was deleted</span>' : p.type === 'saver' ? 'No paying account linked — this just records it in the saver' : 'No account linked — this just marks it paid'} · ${esc(p.currency)}${change}</div>
      ${destLine}
      ${picker}
      ${confirmedAfter ? `<div class="hint">You updated this balance on ${fmtDate(acct.updatedAt)}, so it may already include this.</div>` : ''}
      ${cross ? `<div class="pay-row">${amtInput}</div>${cross}<div class="pay-row">${buttons}</div>` : `<div class="pay-row">${amtInput}${buttons}</div>`}
      ${p.type === 'cashflow' ? `<div class="pay-row pay-scope" data-base="${p.amount}" ${Math.abs((+(ui.amt.get(p.key) ?? p.amount)) - p.amount) > 0.005 ? '' : 'hidden'}>
        <label class="check"><input type="radio" name="scope-${esc(p.key)}" value="once" ${ui.scope.get(p.key) !== 'always' ? 'checked' : ''}> Just this time</label>
        <label class="check"><input type="radio" name="scope-${esc(p.key)}" value="always" ${ui.scope.get(p.key) === 'always' ? 'checked' : ''}> From now on</label>
      </div>` : ''}
    </div>`;
  }).join('');
  const keepAmounts = () => { for (const box of dialog().querySelectorAll('.pay-item')) ui.amt.set(box.dataset.key, $('.pay-amt', box).value); };
  openSheet(list.length === 1 ? 'Confirm payment' : `Confirm ${plural(list.length, 'payment')}`, `<p class="sub">Nothing changes until you tap. Change the amount or account first if it was different. “Already included” means the balance you entered already reflects it.</p><div class="pay-list">${items}</div>`, (e) => {
    if (e.target.closest('[data-pay-change]')) {
      keepAmounts();
      ui.open.add(e.target.closest('.pay-item').dataset.key);
      return redraw();
    }
    const b = e.target.closest('[data-pay]');
    if (!b) return;
    const box = b.closest('.pay-item');
    const p = current().find((x) => x.key === box.dataset.key);
    if (p) {
      const apply = b.dataset.pay === 'apply';
      const none = b.dataset.pay === 'none';
      const amt = +$('.pay-amt', box).value;
      if (!none && (apply || p.type === 'saver') && !(amt >= 0)) return toast('Enter the amount first.', 'error');
      const fromSel = $('.pay-from', box);
      const from = fromSel ? { currency: fromSel.value, amount: +$('.pay-conv', box).value } : null;
      if (apply && from && !(from.amount >= 0 && $('.pay-conv', box).value !== '')) return toast(`Enter the amount in ${from.currency} first.`, 'error');
      const acct = state.accounts.find((a) => a.id === p.accountId);
      if (apply && acct && p.sign < 0) {
        const cur = from ? from.currency : p.currency;
        const left = Calc.shortfall(acct, cur, from ? from.amount : amt, p.date);
        if (left > 0 && !confirm(`“${acct.name}” only has ${money((from ? from.amount : amt) - left, cur)} in ${cur} in the app — this would leave it at ${money(-left, cur)}. If its real balance is higher, update it first. Deduct anyway?`)) return;
      }
      const snap = JSON.stringify(state);
      const recv = $('.pay-recv', box);
      const pp = recv ? { ...p, toCurrency: recv.dataset.cur, received: +recv.value } : p;
      const res = Calc.resolvePayment(state, none ? { ...pp, paidIn: false } : pp, apply, amt, Date.now(), from);
      if (p.type === 'cashflow' && !none) {
        // A different amount "from now on" becomes an amount change from this payment's date.
        const scope = box.querySelector('.pay-scope:not([hidden]) input:checked');
        const c = state.cashflows.find((x) => x.id === p.id);
        if (c && scope && scope.value === 'always' && isFinite(amt)) {
          const changes = (c.changes || []).filter((x) => x.from !== p.date).concat({ from: p.date, amount: amt });
          state.cashflows = state.cashflows.map((x) => (x.id === c.id ? { ...x, changes, _mt: Date.now() } : x));
        }
        // That was its last payment: ask about extending once the payments are done.
        if (c && c.endDate && c.endAsked !== c.endDate && !Calc.occurrences(c, Calc.toISO(Calc.addDays(Calc.parseDate(p.date), 1)), c.endDate).length && !ui.extend.includes(c.id)) ui.extend.push(c.id);
      }
      if (ui.always.get(p.key) && ui.acct.has(p.key)) setPayingAccount(p, p.accountId || '');
      ui.acct.delete(p.key); ui.amt.delete(p.key); ui.open.delete(p.key); ui.always.delete(p.key); ui.scope.delete(p.key);
      commit();
      const used = res && res.paidAmount != null ? ` (${money(res.paidAmount, res.paidCurrency)})` : '';
      const nm = p.name.replace(/\((\d{4}-\d{2})\)/, (_, m) => `(${fmtMonth(m)})`);
      const msg = none ? `${nm}: not paid this month` : apply ? `${nm}: balance updated${used}` : p.type === 'saver' ? `${nm}: ${money(amt, p.currency)} recorded` : `${nm}: marked as already included`;
      redraw();
      undoToast(msg, () => { restoreSnapshot(snap); redraw(); });
      return;
    }
    redraw();
  });
  // Keep the converted amount in step with the amount and the chosen balance.
  const listEl = $('.pay-list', dialog());
  if (listEl) {
    listEl.oninput = listEl.onchange = (e) => {
      const box = e.target.closest('.pay-item');
      if (box && e.type === 'change' && e.target.classList.contains('pay-acct')) {
        keepAmounts();
        ui.acct.set(box.dataset.key, e.target.value);
        return redraw();
      }
      if (box && e.target.classList.contains('pay-always')) { ui.always.set(box.dataset.key, e.target.checked); return; }
      // A different amount: show "Just this time / From now on".
      if (box && e.target.matches('.pay-scope input')) { ui.scope.set(box.dataset.key, e.target.value); return; }
      const scope = box && $('.pay-scope', box);
      if (scope && e.target.classList.contains('pay-amt')) scope.hidden = !(Math.abs(+e.target.value - +scope.dataset.base) > 0.005);
      if (box && e.target.classList.contains('pay-amt') && $('.pay-recv', box)) { const r = $('.pay-recv', box); r.value = convertedPay(e.target.value, box.dataset.cur, r.dataset.cur); }
      if (!box || !$('.pay-from', box) || e.target.classList.contains('pay-conv')) return;
      $('.pay-conv', box).value = convertedPay($('.pay-amt', box).value, box.dataset.cur, $('.pay-from', box).value);
    };
  }
}

// "Always pay this from here": make the chosen account the usual one for that bill / card / saver.
function setPayingAccount(p, accountId) {
  const now = Date.now();
  if (p.type === 'cashflow') {
    const cf = state.cashflows.find((c) => c.id === p.id);
    if (cf) { cf.accountId = accountId; cf._mt = now; }
  } else if (p.type === 'saver') {
    const dep = state.deposits.find((d) => d.id === p.id);
    if (dep) { dep.payFromAccountId = accountId || undefined; dep._mt = now; }
  } else if (p.type === 'card') {
    const e = state.spending.find((x) => x.id === p.id);
    const card = e && cardById(e.cardId);
    if (card) { card.payFromAccountId = accountId; card._mt = now; }
    if (e) { delete e.payFromAccountId; e._mt = now; }
  }
}

// ---------------------------------------------------------------- monthly check-in

// `prefill` (after an Undo) puts back what was typed: extra rows added, then every field's value.
function openCheckin(prefill) {
  if (!state.accounts.length) return toast('Add a bank account first.');
  const t = todayISO();
  const lm = lastMonth();
  const spendRow = () => `<div class="ci-spend"><input class="ci-card" placeholder="New card name" aria-label="Card"><input class="ci-amt" type="number" step="any" inputmode="decimal" placeholder="Amount" aria-label="Amount"><input class="ci-cur" list="currency-list" maxlength="3" value="${esc(base())}" aria-label="Currency"></div>`;
  const cardLines = state.cards.map((c) => {
    const done = state.spending.find((e) => e.cardId === c.id && e.month === lm);
    return `<label class="ci-line ci-card-line"><span class="ci-card-name">${esc(c.name)}</span>${done
      ? `<span class="sub">recorded: ${money(done.amount, done.currency)}</span>`
      : `<input type="number" step="any" inputmode="decimal" data-card="${esc(c.id)}" data-month="${lm}" placeholder="${esc(c.currency || base())} statement" aria-label="${esc(c.name)} statement for ${fmtMonth(lm)}">`}</label>`;
  }).join('');
  // Earlier months (up to 3 per card) that still have no statement.
  const missingEarlier = state.cards.flatMap((c) => missingStatementMonths(c).filter((m) => m < lm).slice(0, 3).map((m) => `<label class="ci-line ci-card-line"><span class="ci-card-name">${esc(c.name)} <span class="sub">${esc(fmtMonth(m))}</span></span><input type="number" step="any" inputmode="decimal" data-card="${esc(c.id)}" data-month="${m}" placeholder="${esc(c.currency || base())} statement" aria-label="${esc(c.name)} statement for ${fmtMonth(m)}"></label>`)).join('');
  const blocks = state.accounts.map((a) => {
    const lines = Calc.accountBalances(a);
    return `<div class="ci-acct" data-id="${esc(a.id)}">
      <div class="ci-name"><strong>${esc(a.name)}</strong>${a.platform ? ` <span class="sub">· ${esc(a.platform)}</span>` : ''}</div>
      ${lines.map((b) => {
        const v = round2(Calc.balanceValue(b, t).value);
        return `<label class="ci-line"><span class="cur-tag">${esc(b.currency)}</span>${pmWrap(`<input type="number" step="any" inputmode="decimal" data-cur="${esc(b.currency)}" data-orig="${v}" value="${v}" aria-label="${esc(a.name)} ${esc(b.currency)} balance">`)}${+b.rate ? `<span class="sub">incl. est. interest</span>` : ''}</label>${a.everyday ? `<div class="ci-ev" data-ev-cur="${esc(b.currency)}" aria-live="polite"></div>` : ''}`;
      }).join('') || '<p class="sub">No balances yet — tap the account later to add some.</p>'}
    </div>`;
  }).join('');
  // Payments due since the last check-in: the balances entered here already include them.
  const pending = Calc.pendingPayments(state, t);
  const payLines = pending.map((p) => {
    const acct = state.accounts.find((a) => a.id === p.accountId);
    return `<label class="ci-pay"><input type="checkbox" data-pay-key="${esc(p.key)}" checked><span class="grow"><strong>${payName(p)}</strong><div class="sub">${fmtDate(p.date)} · ${p.sign > 0 ? '+' : '−'}${money(p.amount, p.currency)}${acct ? ` · ${p.sign > 0 ? 'into' : 'from'} ${esc(acct.name)}` : ''}</div></span></label>`;
  }).join('');
  const extraRow = () => `<div class="ci-extra"><select class="ci-x-kind" aria-label="Type"><option value="income">Extra income</option><option value="expense">One-off cost</option></select><input class="ci-x-name" placeholder="e.g. Bonus" aria-label="What"><input class="ci-x-amt" type="number" step="any" inputmode="decimal" placeholder="Amount" aria-label="Amount"><input class="ci-x-cur" list="currency-list" maxlength="3" value="${esc(base())}" aria-label="Currency"></div>`;
  const html = `<p class="sub">Update each balance from your bank apps; leave the ones that haven’t changed.</p>
    ${blocks}
    ${pending.length ? `<h3>${icon('check')} Due since your last check-in</h3>
    <p class="sub">Ticked = already in the balances above: it’s marked as done and nothing is taken off again. Untick anything that hasn’t gone through yet — you’ll be asked about it later.</p>
    <div class="ci-pays">${payLines}</div>` : ''}
    <h3>${icon('card')} Card spending for ${fmtMonth(lm)}</h3>
    <p class="sub">Optional — each card’s statement total. Leave blank to skip a card.</p>
    ${cardLines}
    <div class="ci-spend-rows">${state.cards.length ? '' : spendRow()}</div>
    <button type="button" class="btn small" data-ci="add-card">+ ${state.cards.length ? 'A card not listed' : 'Another card'}</button>
    ${missingEarlier ? `<h3>${icon('card')} Earlier months without a statement</h3><p class="sub">Optional — so Cash Flow → Months shows real card spending instead of an estimate. Saved as already paid.</p>${missingEarlier}` : ''}
    <h3>${icon('sparkle')} Extra income or one-off costs in ${fmtMonth(lm)}</h3>
    <p class="sub">Optional — e.g. a bonus or a big one-off purchase. Only used in Cash Flow’s month by month; it doesn’t change any balance (the balances above already include it).</p>
    <div class="ci-extras">${extraRow()}</div>
    <button type="button" class="btn small" data-ci="add-extra">+ Add another</button>
    <div class="row-actions ci-actions"><button class="btn primary" data-ci="save">Save check-in</button><button class="btn" data-ci="later">Remind me tomorrow</button><button class="btn ghost" data-ci="skip">Skip this month</button></div>
    <p class="form-error" role="alert"></p>`;
  const fill = () => {
    if (!prefill) return;
    const box = dialog();
    for (let i = 0; i < prefill.cards; i++) $('.ci-spend-rows', box).insertAdjacentHTML('beforeend', spendRow());
    for (let i = 0; i < prefill.extras; i++) $('.ci-extras', box).insertAdjacentHTML('beforeend', extraRow());
    [...box.querySelectorAll('.modal-body input:not(.ci-ev-amt), .modal-body select')].forEach((el, i) => {
      if (i >= prefill.values.length) return;
      if (el.type === 'checkbox') el.checked = prefill.values[i];
      else el.value = prefill.values[i];
    });
  };
  openSheet(`Monthly check-in — ${fmtDate(Calc.checkinDate(state, t))}`, html, (e) => {
    const b = e.target.closest('[data-ci]');
    if (!b) return;
    const box = dialog();
    const action = b.dataset.ci;
    if (action === 'add-card') { $('.ci-spend-rows', box).insertAdjacentHTML('beforeend', spendRow()); return; }
    if (action === 'add-extra') { $('.ci-extras', box).insertAdjacentHTML('beforeend', extraRow()); return; }
    if (action === 'later') { dialog().close(); return; }
    if (action === 'skip') {
      const snap = JSON.stringify(state);
      Calc.recordCheckin(state, t, true, Date.now());
      dialog().close();
      commit();
      undoToast('Check-in skipped this month', () => { restoreSnapshot(snap); openCheckin(); });
      return;
    }
    // save: validate card rows first
    const cards = [...box.querySelectorAll('.ci-spend')].map((r) => ({ platform: $('.ci-card', r).value.trim(), amount: $('.ci-amt', r).value, currency: $('.ci-cur', r).value.trim().toUpperCase() })).filter((c) => c.amount !== '');
    const known = [...box.querySelectorAll('input[data-card]')].filter((i) => i.value !== '').map((i) => ({ cardId: i.dataset.card, month: i.dataset.month || lm, amount: i.value }));
    for (const c of known) if (!isFinite(+c.amount)) return ($('.form-error', box).textContent = 'Card amounts must be numbers.');
    const extras = [...box.querySelectorAll('.ci-extra')].map((r) => ({ kind: $('.ci-x-kind', r).value, name: $('.ci-x-name', r).value.trim(), amount: $('.ci-x-amt', r).value, currency: $('.ci-x-cur', r).value.trim().toUpperCase() })).filter((x) => x.amount !== '');
    for (const x of extras) {
      if (!(+x.amount > 0)) return ($('.form-error', box).textContent = 'Extra amounts must be numbers above 0.');
      if (!/^[A-Z]{3}$/.test(x.currency)) return ($('.form-error', box).textContent = 'Currency must be a 3-letter code like HKD or GBP.');
    }
    for (const c of cards) {
      if (!c.platform) return ($('.form-error', box).textContent = 'Give the new card a name.');
      if (!isFinite(+c.amount)) return ($('.form-error', box).textContent = 'Card amounts must be numbers.');
      if (!/^[A-Z]{3}$/.test(c.currency)) return ($('.form-error', box).textContent = 'Card currency must be a 3-letter code like HKD or GBP.');
    }
    const now = Date.now();
    const snap = JSON.stringify(state);
    const typed = {
      cards: box.querySelectorAll('.ci-spend').length - (state.cards.length ? 0 : 1),
      extras: box.querySelectorAll('.ci-extra').length - 1,
      values: [...box.querySelectorAll('.modal-body input:not(.ci-ev-amt), .modal-body select')].map((el) => (el.type === 'checkbox' ? el.checked : el.value)),
    };
    // Everyday spending: worked out before anything changes (the expected balance uses the
    // balances and payments as they are now).
    const everyday = [];
    for (const el of box.querySelectorAll('.ci-ev')) {
      const acct = state.accounts.find((a) => a.id === el.closest('.ci-acct').dataset.id);
      const cur = el.dataset.evCur;
      const r = acct && everydayCalc(box, acct, cur, t);
      const amtEl = el.querySelector('.ci-ev-amt');
      const amt = amtEl ? +amtEl.value : 0;
      if (r && r.changed && amtEl && amt > 0.005) everyday.push({ acct, cur, amt: round2(amt), from: r.from });
    }
    let changed = 0;
    for (const el of box.querySelectorAll('.ci-acct')) {
      const acct = state.accounts.find((a) => a.id === el.dataset.id);
      if (!acct) continue;
      let touched = false;
      for (const input of el.querySelectorAll('input[data-cur]')) {
        if (input.value === '' || Math.abs(+input.value - +input.dataset.orig) < 0.005) continue;
        const line = Calc.accountBalances(acct).find((x) => x.currency === input.dataset.cur);
        line.amount = round2(+input.value);
        line.checked = t;
        delete line.carry;
        if (+line.rate) line.asOf = t;
        touched = true;
        changed++;
      }
      if (touched) {
        acct.balances = Calc.accountBalances(acct);
        acct.updatedAt = new Date().toISOString();
        acct._mt = now;
      }
    }
    for (const k of known) {
      const card = cardById(k.cardId);
      const due = Calc.cardDueDate(card, k.month) || undefined;
      // Earlier months are old statements: saved as already paid, so they don't show as overdue.
      const old = k.month < lm;
      state.spending.push({ id: uid(), cardId: k.cardId, month: k.month, platform: card.name, amount: +k.amount, currency: card.currency || base(), dueDate: due, ...(old ? { paidOn: due || t } : {}), note: old ? 'added in the check-in' : '', _mt: now });
    }
    for (const c of cards) {
      const card = { id: uid(), name: c.platform, platform: '', currency: c.currency, dueDay: null, payFromAccountId: '', _mt: now };
      state.cards.push(card);
      state.spending.push({ id: uid(), cardId: card.id, month: lm, platform: card.name, amount: +c.amount, currency: c.currency, note: '', _mt: now });
    }
    if (everyday.length && !Array.isArray(state.everyday)) state.everyday = [];
    for (const x of everyday) {
      for (const part of Calc.splitByMonth(x.from, t, x.amt)) {
        if (!(part.amount > 0)) continue;
        state.everyday.push({ id: uid(), accountId: x.acct.id, accountName: x.acct.name, currency: x.cur, amount: part.amount, month: part.month, from: x.from || t, to: t, _mt: now });
      }
    }
    // Ticked payments are already in the balances: mark them done without changing anything.
    let handled = 0;
    for (const cb of box.querySelectorAll('input[data-pay-key]')) {
      if (!cb.checked) continue;
      const p = Calc.pendingPayments(state, t).find((x) => x.key === cb.dataset.payKey);
      if (p) { Calc.resolvePayment(state, p, false, p.amount, now); handled++; }
    }
    // Extras are one-off Cash Flow items dated in that month (no account, so no balance change).
    const lmEnd = Calc.toISO(Calc.addDays(Calc.addMonths(Calc.parseDate(`${lm}-01`), 1), -1));
    for (const x of extras) {
      state.cashflows.push({ id: uid(), name: x.name || (x.kind === 'income' ? 'Extra income' : 'One-off cost'), kind: x.kind, category: 'One-off', amount: +x.amount, currency: x.currency, frequency: 'once', nextDate: lmEnd, active: true, _mt: now });
    }
    Calc.recordCheckin(state, t, false, now);
    dialog().close();
    commit();
    const parts = [`${plural(changed, 'balance')} updated`, known.length + cards.length ? `${plural(known.length + cards.length, 'card statement')} recorded` : '', handled ? `${plural(handled, 'payment')} marked done` : '', extras.length ? `${plural(extras.length, 'extra')} added` : '', ...everyday.map((x) => `everyday spending ${money(x.amt, x.cur)} from ${x.acct.name}`)].filter(Boolean);
    undoToast(`Check-in saved — ${parts.join(', ')}`, () => { restoreSnapshot(snap); openCheckin(typed); });
  });
  fill();
  const body = $('.modal-body', dialog());
  body.addEventListener('input', (e) => {
    if (e.target.classList.contains('ci-ev-amt')) e.target.dataset.edited = '1';
    else paintEveryday(body, t);
  });
  body.addEventListener('change', (e) => { if (!e.target.closest('.ci-ev-amt')) paintEveryday(body, t); });
  paintEveryday(body, t);
}

// ---------------------------------------------------------------- everyday spending

// Where an everyday account's spending is counted from: the last time its balance was typed in
// (a check-in or its form), else the last check-in.
function everydayFrom(acct, line, t) {
  const prev = state.activity.filter((e) => e.kind === 'checkin' && !e.skipped && e.date < t).map((e) => e.date).sort().pop();
  return [line && line.checked, prev].filter((d) => d && d < t).sort().pop() || null;
}

// What an everyday account's line in the check-in works out: the balance it should have from
// everything recorded (plus the ticked payments the typed balance already includes), and the
// difference from what was typed. Positive = spending nobody recorded.
function everydayCalc(box, acct, cur, t) {
  const input = box.querySelector(`.ci-acct[data-id="${CSS.escape(acct.id)}"] input[data-cur="${CSS.escape(cur)}"]`);
  if (!input) return null;
  const orig = +input.dataset.orig;
  const changed = input.value !== '' && Math.abs(+input.value - orig) >= 0.005;
  const keys = new Set([...box.querySelectorAll('input[data-pay-key]')].filter((c) => c.checked).map((c) => c.dataset.payKey));
  const ticked = Calc.pendingPayments(state, t).filter((p) => keys.has(p.key));
  const { expected, parts } = Calc.expectedBalance(state, acct, cur, orig, ticked);
  const line = Calc.accountBalances(acct).find((b) => b.currency === cur);
  return { changed, orig, typed: +input.value, expected, parts, gap: round2(expected - +input.value), from: everydayFrom(acct, line, t) };
}

function paintEveryday(box, t) {
  for (const el of box.querySelectorAll('.ci-ev')) {
    const acct = state.accounts.find((a) => a.id === el.closest('.ci-acct').dataset.id);
    const cur = el.dataset.evCur;
    const r = acct && everydayCalc(box, acct, cur, t);
    if (!r) continue;
    const since = r.from ? `since ${fmtDate(r.from)}` : 'this month';
    let html;
    if (!r.changed) html = `<span class="sub">Type the balance from your bank app to work out everyday spending ${since}.</span>`;
    else if (r.gap >= 0.5) {
      const recorded = r.parts.length ? ` (${money(r.orig, cur)} now in the app${r.parts.map((p) => `, ${p.amount >= 0 ? '+' : '−'}${money(Math.abs(p.amount), cur)} ${esc(p.name)}`).join('')})` : '';
      const old = el.querySelector('.ci-ev-amt');
      // Keep an amount the person changed; otherwise follow the balance typed.
      const amt = old && old.dataset.edited ? old.value : r.gap;
      html = `<div class="ci-ev-calc"><span>Should be <strong>${money(r.expected, cur)}</strong> from what’s recorded${recorded}. You have ${money(r.typed, cur)}.</span></div>
        <label class="ci-ev-row"><span class="grow">Not explained — <strong>everyday spending</strong> ${since}</span><input class="ci-ev-amt" type="number" step="any" inputmode="decimal" value="${esc(amt)}" ${old && old.dataset.edited ? 'data-edited="1"' : ''} aria-label="Everyday spending from ${esc(acct.name)} in ${esc(cur)}"></label>
        <span class="sub">Lower it if part of it was a transfer, or a cost you’ve recorded elsewhere (e.g. a one-off below).</span>`;
    } else if (r.gap <= -0.5) html = `<span class="sub">${money(-r.gap, cur)} more than recorded (e.g. a refund or money from a friend) — not counted as spending. If it was income, add it under Extra income below.</span>`;
    else html = '<span class="sub">Matches everything recorded — no everyday spending.</span>';
    const focused = el.contains(document.activeElement) && document.activeElement.classList.contains('ci-ev-amt');
    if (!focused) el.innerHTML = html;
  }
}

// Change or delete the everyday spending counted for an account in a month.
function openEverydayEdit(ids) {
  const list = (state.everyday || []).filter((e) => ids.includes(e.id));
  if (!list.length) return toast('That’s no longer here.');
  const cur = list[0].currency;
  const total = round2(list.reduce((t, e) => t + (+e.amount || 0), 0));
  const acct = state.accounts.find((a) => a.id === list[0].accountId);
  openForm({
    title: `Everyday spending · ${fmtMonth(list[0].month)}`,
    intro: `Worked out from ${esc(acct ? acct.name : list[0].accountName || 'the account')}’s balance at the check-in: what it should have been from everything recorded, minus what you typed. Change it if part of it was something else.`,
    fields: [{ key: 'amount', label: `Amount (${cur})`, type: 'number', required: true }],
    values: { amount: total },
    submitLabel: 'Save',
    onSave: (v) => {
      if (!(+v.amount >= 0)) return 'Enter an amount (0 or more).';
      const now = Date.now();
      let left = round2(+v.amount);
      list.forEach((e, i) => { const a = i === list.length - 1 ? left : round2(total ? (+e.amount / total) * +v.amount : +v.amount / list.length); left = round2(left - a); e.amount = a; e._mt = now; });
      commit();
      return null;
    },
    onDelete: () => {
      if (!confirm('Delete this everyday spending? The account’s balance doesn’t change.')) return false;
      const snap = JSON.stringify(state);
      const now = Date.now();
      state.everyday = state.everyday.filter((e) => !ids.includes(e.id));
      for (const id of ids) state.deleted = { ...(state.deleted || {}), [id]: now };
      commit();
      setTimeout(() => undoToast('Everyday spending deleted', () => { restoreSnapshot(snap); toast('Delete undone'); }));
      return true;
    },
  });
}

// Pops up the confirm box / check-in at most once a day on this device.
function maybePrompt() {
  if (dialog().open || document.hidden) return;
  const t = todayISO();
  let last = null;
  try { last = localStorage.getItem(PROMPT_KEY); } catch (e) { /* storage unavailable */ }
  if (last === t) return;
  const pending = Calc.pendingPayments(state, t).length;
  const due = Calc.checkinDue(state, t);
  if (!pending && !due) return;
  try { localStorage.setItem(PROMPT_KEY, t); } catch (e) { /* storage unavailable */ }
  // The check-in includes the payments due so far, so it comes first when it's due.
  if (due) openCheckin();
  else reviewPayments();
}

// ---------------------------------------------------------------- transfers

function openTransfer(fromId) {
  const accts = state.accounts;
  if (!accts.length) return toast('Add a bank account first.');
  fromId = fromId || accts[0].id;
  const acctOpts = () => accts.map((a) => ({ value: a.id, label: `${a.name}${a.platform ? ` · ${a.platform}` : ''}` }));
  const curOpts = (id) => {
    const a = accts.find((x) => x.id === id);
    const cs = a ? Calc.accountBalances(a).map((b) => b.currency) : [];
    return (cs.length ? cs : [base()]).map((c) => ({ value: c, label: c }));
  };
  const received = (v) => (v.toCurrency === v.fromCurrency ? v.amount : v.received ?? round2(Calc.convert(v.amount, v.fromCurrency, v.toCurrency, state.fx)));
  openForm({
    title: 'Transfer or exchange',
    intro: 'Moves money between your own accounts, or exchanges currency within one account (e.g. HKD → GBP at your broker): pick the same account and a different currency, and enter what you actually received. Your net worth stays the same.',
    fields: [
      { key: 'fromId', label: 'From account', type: 'select', options: acctOpts, span: true },
      { key: 'fromCurrency', label: 'From currency', type: 'select', options: (v) => curOpts(v.fromId) },
      { key: 'amount', label: 'Amount sent', type: 'number', required: true },
      { key: 'toId', label: 'To account', type: 'select', options: acctOpts, span: true },
      { key: 'toCurrency', label: 'Received in currency', type: 'currency' },
      { key: 'received', label: 'Amount received', type: 'number', help: 'Leave blank to use today’s exchange rate.', showIf: (v) => v.toCurrency && v.fromCurrency && v.toCurrency !== v.fromCurrency },
      { key: 'date', label: 'Date', type: 'date', required: true, default: todayISO },
      { key: 'note', label: 'Note (optional)', span: true },
    ],
    values: { fromId, toId: (accts.find((a) => a.id !== fromId) || accts[0]).id, toCurrency: curOpts(fromId)[0].value },
    isNew: true,
    submitLabel: 'Transfer',
    preview: (v) => {
      if (!(v.amount > 0) || !/^[A-Z]{3}$/.test(v.toCurrency || '')) return '';
      const r = received(v);
      return isFinite(r) ? `${esc(accountName(v.fromId))} −${money(v.amount, v.fromCurrency)} → ${esc(accountName(v.toId))} +${money(r, v.toCurrency)}` : 'No exchange rate yet — enter the amount received.';
    },
    validate: (v) => {
      if (v.fromId === v.toId && v.fromCurrency === v.toCurrency) return 'Pick a different account or currency to transfer to.';
      if (!(v.amount > 0)) return 'Enter an amount above 0.';
      if (!isFinite(received(v))) return 'No exchange rate yet — enter the amount received.';
      return null;
    },
    onSave: (v) => {
      const from = accts.find((a) => a.id === v.fromId);
      const left = Calc.shortfall(from, v.fromCurrency, v.amount, v.date);
      if (left > 0 && !confirm(`“${from.name}” only has ${money(v.amount - left, v.fromCurrency)} in ${v.fromCurrency} in the app — this would leave it at ${money(-left, v.fromCurrency)}. If its real balance is higher, update it first. Transfer anyway?`)) return 'Not transferred — update the account’s balance first if it has more.';
      Calc.transfer(state, { id: `tr-${uid()}`, fromId: v.fromId, fromCurrency: v.fromCurrency, amount: v.amount, toId: v.toId, toCurrency: v.toCurrency, received: received(v), date: v.date, note: v.note }, Date.now());
      commit();
      toast('Transfer recorded');
    },
  });
}

function commit() {
  lockNewPlatforms();
  Calc.linkDeposits(state);
  Calc.linkCards(state);
  const settled = Calc.settleDeposits(state, todayISO(), Date.now());
  recordSnapshot();
  save();
  fillDatalists();
  render();
  for (const e of settled) toast(e.kind === 'deposit-cash' ? `Fixed deposit at ${e.platform} matured — moved to ${e.accountName}` : `Fixed deposit at ${e.platform} renewed`);
  queueSync();
}
