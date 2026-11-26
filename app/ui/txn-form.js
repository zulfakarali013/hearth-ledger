// The add / edit transaction form: date, payee, category, amount and whether it is money in or out.

import { esc } from '../lib/html.js';
import { todayIso } from '../lib/dates.js';

export function txnForm(state, txn = null) {
  const t = txn || { date: todayIso(), payee: '', category: 'groceries', amount: 0, note: '' };
  const dir = t.amount > 0 || t.category === 'income' ? 'in' : 'out';
  const options = state.groups
    .map((g) => `<optgroup label="${g.name}">${state.categories.filter((c) => c.group === g.id).map((c) => `<option value="${c.id}" ${c.id === t.category ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</optgroup>`)
    .join('');
  return `<div class="txn-form" data-form data-edit="${txn ? txn.id : ''}">
  <div class="seg" role="radiogroup" aria-label="Money in or out">
    <label><input type="radio" name="dir" value="out" ${dir === 'out' ? 'checked' : ''}> Money out</label>
    <label><input type="radio" name="dir" value="in" ${dir === 'in' ? 'checked' : ''}> Money in</label>
  </div>
  <label>Date<input type="date" name="date" value="${t.date}" required></label>
  <label>Payee<input name="payee" value="${esc(t.payee)}" placeholder="e.g. Aldi" required></label>
  <label>Category<select name="category"><option value="income" ${t.category === 'income' ? 'selected' : ''}>Income</option>${options}</select></label>
  <label>Amount<input name="amount" inputmode="decimal" value="${t.amount ? (Math.abs(t.amount) / 100).toFixed(2) : ''}" placeholder="0.00" required></label>
  <label class="wide">Note<input name="note" value="${esc(t.note || '')}" placeholder="optional"></label>
  <div class="form-actions"><button class="btn primary" data-save>${txn ? 'Save changes' : 'Add transaction'}</button>${txn ? '<button class="btn" data-cancel>Cancel</button>' : ''}<span class="form-error" data-error role="alert"></span></div>
</div>`;
}

/** Reads the form; returns { txn } or { error }. */
export function readTxnForm(form, toCents) {
  const get = (n) => form.querySelector(`[name="${n}"]`).value.trim();
  const dir = form.querySelector('[name="dir"]:checked').value;
  const cents = toCents(get('amount'));
  if (!get('date')) return { error: 'Pick a date.' };
  if (!get('payee')) return { error: 'Who was it paid to or from?' };
  if (!Number.isFinite(cents) || cents <= 0) return { error: 'Enter an amount above zero, like 54.20.' };
  const category = get('category');
  const sign = category === 'income' || dir === 'in' ? 1 : -1;
  return { txn: { date: get('date'), payee: get('payee'), category, amount: sign * Math.abs(cents), note: get('note') } };
}
