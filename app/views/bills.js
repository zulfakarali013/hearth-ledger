// Bills: a calendar of the month with every recurring bill on its due day, and the list with paid / due / overdue
// status from the ledger. "Mark paid" records the payment as a transaction.

import { billSchedule, billTotals } from '../calc/bill-schedule.js';
import { chip, section } from '../ui/blocks.js';
import { daysInMonth, monthName, niceDate, todayIso } from '../lib/dates.js';
import { money, moneyShort } from '../lib/money.js';
import { esc } from '../lib/html.js';
import { toast } from '../ui/toast.js';

function calendar(rows, month) {
  const [y, m] = month.split('-').map(Number);
  const lead = (new Date(y, m - 1, 1).getDay() + 6) % 7; // Monday first
  const today = todayIso();
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push('<div class="day empty"></div>');
  for (let d = 1; d <= daysInMonth(month); d++) {
    const iso = `${month}-${String(d).padStart(2, '0')}`;
    const due = rows.filter((r) => r.due === iso);
    cells.push(`<div class="day ${iso === today ? 'today' : ''}"><span class="dnum">${d}</span>${due.map((r) => `<span class="pill ${r.status}" title="${esc(r.payee)} ${money(r.amountDue)}">${esc(r.short || r.payee)} ${moneyShort(r.amountDue)}</span>`).join('')}</div>`);
  }
  return `<div class="cal"><div class="cal-head">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<span>${d}</span>`).join('')}</div><div class="cal-grid">${cells.join('')}</div></div>`;
}

export function render({ state, month }) {
  const rows = billSchedule(state, month);
  const t = billTotals(rows);
  const subs = state.bills.filter((b) => b.category === 'subscriptions').reduce((s, b) => s + b.amount, 0);
  const list = rows
    .map((r) => `<tr><td class="nowrap">${niceDate(r.due)}</td><td class="bill-name"><b>${esc(r.payee)}</b></td><td class="num">${money(r.amountDue)}${r.varies && !r.paid ? ' <small class="muted">est.</small>' : ''}</td><td>${r.autopay ? 'Autopay' : 'Pay by hand'}</td><td>${chip(r.status, r.status === 'paid' ? `Paid ${r.paid.date.slice(5)}` : r.status === 'overdue' ? `${-r.days}d overdue` : r.status === 'soon' ? `Due in ${r.days}d` : undefined)}</td><td>${r.status !== 'paid' ? `<button class="btn small" data-pay="${r.id}">Mark paid</button>` : ''}</td></tr>`)
    .join('');
  return `<div class="page bills">
  <div class="page-head"><div><h1>Bills <small>${monthName(month)}</small></h1><p class="lede">${t.count} recurring bills, ${money(t.paid + t.left)} a month. ${t.paidCount} paid (${money(t.paid)}), ${money(t.left)} still to go out${t.overdue ? `, <b class="neg">${t.overdue} overdue</b>` : ''}. Streaming and apps alone cost ${money(subs)} a month, ${money(subs * 12)} a year.</p></div></div>
  <div class="grid-2 cal-first">
    ${section('Calendar', calendar(rows, month) + '<p class="legend"><i class="sw paid"></i>paid <i class="sw soon"></i>due within 7 days <i class="sw overdue"></i>overdue <i class="sw upcoming"></i>later</p>')}
    ${section('Every bill this month', `<div class="table-wrap"><table class="bill-table"><thead><tr><th>Due</th><th>Bill</th><th class="num">Amount</th><th>How</th><th>Status</th><th></th></tr></thead><tbody>${list}</tbody></table></div>`)}
  </div>
</div>`;
}

export function bind(root, { state, store, month }) {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pay]');
    if (!b) return;
    const bill = state.bills.find((x) => x.id === b.dataset.pay);
    store.markBillPaid(bill, todayIso(), bill.amount, month);
    toast(`Marked ${bill.payee} paid: ${money(bill.amount)}`);
  });
}
