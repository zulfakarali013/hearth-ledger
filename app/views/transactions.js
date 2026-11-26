// Transactions: the household ledger for the selected month. Add, edit and delete entries, filter by category,
// direction or text, see the filtered total, export to CSV and import a bank's CSV.

import { txnForm, readTxnForm } from '../ui/txn-form.js';
import { amountCell, section } from '../ui/blocks.js';
import { toCsv, fromCsv, download } from '../data/ledger-files.js';
import { monthName, monthOf, niceDate } from '../lib/dates.js';
import { money, toCents } from '../lib/money.js';
import { esc, routeParams } from '../lib/html.js';
import { toast } from '../ui/toast.js';

const filters = { cat: 'all', dir: 'all', q: '' };
let editing = null;

function catName(state, id) {
  return id === 'income' ? 'Income' : state.categories.find((c) => c.id === id)?.name || id;
}

function filtered(state, month) {
  const q = filters.q.toLowerCase();
  return state.txns
    .filter((t) => monthOf(t.date) === month)
    .filter((t) => filters.cat === 'all' || t.category === filters.cat)
    .filter((t) => filters.dir === 'all' || (filters.dir === 'in' ? t.amount > 0 : t.amount < 0))
    .filter((t) => !q || t.payee.toLowerCase().includes(q) || (t.note || '').toLowerCase().includes(q) || catName(state, t.category).toLowerCase().includes(q))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id, 'en', { numeric: true }));
}

function tableHtml(state, month) {
  const list = filtered(state, month);
  const inn = list.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const out = list.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0);
  const rows = list
    .map((t) => `<tr><td class="nowrap">${niceDate(t.date)}</td><td><b>${esc(t.payee)}</b>${t.note ? `<small class="muted"> · ${esc(t.note)}</small>` : ''}${t.bill ? ' <span class="tag">bill</span>' : ''}</td><td><span class="cat">${esc(catName(state, t.category))}</span></td><td class="num">${amountCell(t.amount)}</td><td class="row-actions"><button class="btn small" data-edit="${t.id}">Edit</button><button class="btn small ghost" data-del="${t.id}" aria-label="Delete ${esc(t.payee)}">Delete</button></td></tr>`)
    .join('');
  return `<p class="table-sum"><b>${list.length}</b> shown · in <span class="amt in">+${money(inn)}</span> · out <span class="amt out">−${money(out)}</span> · net <b>${money(inn - out)}</b></p>
  <div class="table-wrap"><table class="ledger"><thead><tr><th>Date</th><th>Payee</th><th>Category</th><th class="num">Amount</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${rows || '<tr><td colspan="5" class="muted">No transactions match these filters.</td></tr>'}</tbody></table></div>`;
}

export function render({ state, month }) {
  const add = routeParams().get('add') === '1';
  const editTxn = editing ? state.txns.find((t) => t.id === editing) : null;
  const catOptions = state.categories.map((c) => `<option value="${c.id}" ${filters.cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
  return `<div class="page transactions">
  <div class="page-head"><div><h1>Transactions <small>${monthName(month)}</small></h1><p class="lede">Every dollar in and out of joint checking. Add what you spend the same day; the budget, bills, goals and reports all read from this list.</p></div>
  <div class="head-actions"><button class="btn" data-export>Export CSV</button><label class="btn file">Import CSV<input type="file" accept=".csv,text/csv" data-import hidden></label></div></div>
  ${section(editTxn ? 'Edit transaction' : 'Add a transaction', txnForm(state, editTxn), { id: 'add-form' })}
  ${section('Ledger', `<div class="filters">
    <label>Category<select data-f="cat"><option value="all">All categories</option><option value="income" ${filters.cat === 'income' ? 'selected' : ''}>Income</option>${catOptions}</select></label>
    <label>Direction<select data-f="dir"><option value="all">In and out</option><option value="in" ${filters.dir === 'in' ? 'selected' : ''}>Money in</option><option value="out" ${filters.dir === 'out' ? 'selected' : ''}>Money out</option></select></label>
    <label class="grow">Search<input data-f="q" type="search" value="${esc(filters.q)}" placeholder="payee, note or category"></label>
  </div><div data-table>${tableHtml(state, month)}</div>`)}
  ${add ? '<span data-focus-add hidden></span>' : ''}
</div>`;
}

export function bind(root, { state, store, month, rerender }) {
  const table = root.querySelector('[data-table]');
  const refresh = () => (table.innerHTML = tableHtml(state, month));
  root.querySelectorAll('[data-f]').forEach((el) =>
    el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', () => { filters[el.dataset.f] = el.value; refresh(); }),
  );
  if (root.querySelector('[data-focus-add]')) root.querySelector('[name="payee"]').focus({ preventScroll: true });
  root.addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('[data-save]')) {
      const form = root.querySelector('[data-form]');
      const { txn, error } = readTxnForm(form, toCents);
      if (error) { form.querySelector('[data-error]').textContent = error; return; }
      if (form.dataset.edit) { store.updateTxn(form.dataset.edit, txn); toast(`Saved ${txn.payee}`); editing = null; }
      else { store.addTxn(txn); toast(`Added ${txn.payee} ${txn.amount > 0 ? '+' : '−'}${money(Math.abs(txn.amount))}`); }
    } else if (t.closest('[data-cancel]')) { editing = null; rerender(); }
    else if (t.closest('[data-edit]')) { editing = t.closest('[data-edit]').dataset.edit; rerender(); root.ownerDocument.getElementById('add-form')?.scrollIntoView(); }
    else if (t.closest('[data-del]')) {
      const id = t.closest('[data-del]').dataset.del;
      const txn = state.txns.find((x) => x.id === id);
      if (txn && confirm(`Delete ${txn.payee} ${money(Math.abs(txn.amount))} on ${txn.date}?`)) { store.deleteTxn(id); toast(`Deleted ${txn.payee}`); }
    } else if (t.closest('[data-export]')) {
      download(`hearth-ledger-${month}.csv`, toCsv(filtered(state, month), (id) => catName(state, id)));
      toast('CSV downloaded');
    }
  });
  root.querySelector('[data-import]').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const { rows, skipped } = fromCsv(await file.text(), state.categories);
    store.importTxns(rows);
    toast(`Imported ${rows.length} rows${skipped ? `, skipped ${skipped}` : ''}`);
  });
}
