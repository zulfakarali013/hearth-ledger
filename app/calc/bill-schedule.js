// The month's bills: when each is due, whether the ledger shows it paid, and how many days are left.

import { dayIn, daysBetween, monthOf, todayIso } from '../lib/dates.js';

export function billSchedule(state, month, today = todayIso()) {
  const paidBy = {};
  for (const t of state.txns) if (t.bill && (t.forMonth || monthOf(t.date)) === month) paidBy[t.bill] = t;
  return state.bills
    .map((b) => {
      const due = dayIn(month, b.day);
      const paid = paidBy[b.id] || null;
      const days = daysBetween(today, due);
      let status = 'upcoming';
      if (paid) status = 'paid';
      else if (days < 0) status = 'overdue';
      else if (days <= 7) status = 'soon';
      return { ...b, due, paid, days, status, amountDue: paid ? -paid.amount : b.amount };
    })
    .sort((a, b) => a.due.localeCompare(b.due));
}

export function billTotals(rows) {
  const out = { paid: 0, left: 0, count: rows.length, paidCount: 0, overdue: 0 };
  for (const r of rows) {
    if (r.status === 'paid') { out.paid += r.amountDue; out.paidCount++; }
    else out.left += r.amountDue;
    if (r.status === 'overdue') out.overdue++;
  }
  return out;
}

/** Bills due from today over the next n days, this month and next. */
export function nextBills(state, n, today = todayIso()) {
  const month = monthOf(today);
  const [y, m] = month.split('-').map(Number);
  const next = `${m === 12 ? y + 1 : y}-${String(m === 12 ? 1 : m + 1).padStart(2, '0')}`;
  return [...billSchedule(state, month, today), ...billSchedule(state, next, today)]
    .filter((b) => b.status !== 'paid' && b.days <= n)
    .sort((a, b) => a.due.localeCompare(b.due));
}
