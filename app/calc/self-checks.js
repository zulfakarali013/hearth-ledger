// Self-checks shown in the strip under the header: each is recomputed from the ledger on every change, so the
// figures on every page can be trusted to agree with each other.

import { summarizeMonth } from './month-summary.js';
import { budgetRows, groupTotals, unassigned } from './budget-status.js';
import { billSchedule, billTotals } from './bill-schedule.js';
import { simulatePayoff } from './debt-payoff.js';
import { monthOf, todayIso } from '../lib/dates.js';

export function runChecks(state, month, today = todayIso()) {
  const known = new Set(['income', ...state.categories.map((c) => c.id)]);
  const uncategorized = state.txns.filter((t) => !known.has(t.category)).length;
  const future = state.txns.filter((t) => t.date > today).length;
  const seen = new Set();
  let duplicates = 0;
  for (const t of state.txns) {
    const k = `${t.date}|${t.payee}|${t.amount}`;
    if (seen.has(k)) duplicates++;
    seen.add(k);
  }
  const s = summarizeMonth(state, month);
  const rows = budgetRows(state, month);
  const g = groupTotals(rows);
  const groupSum = Object.values(g).reduce((a, x) => a + x.actual, 0);
  const bills = billTotals(billSchedule(state, monthOf(today), today));
  const payoff = simulatePayoff(state.debts, state.debtExtra, state.debtMethod);
  const free = unassigned(state);
  return [
    { id: 'count', ok: true, label: `${state.txns.length} transactions` },
    { id: 'categorized', ok: uncategorized === 0, label: `${uncategorized} uncategorized` },
    { id: 'agree', ok: groupSum === s.outflow, label: groupSum === s.outflow ? 'pages agree to the cent' : 'totals differ' },
    { id: 'zero', ok: free === 0, label: free === 0 ? '$0 unassigned' : `${(free / 100).toFixed(2)} unassigned` },
    { id: 'bills', ok: true, label: `${bills.paidCount}/${bills.count} bills paid${bills.overdue ? ` · ${bills.overdue} overdue flagged` : ''}` },
    { id: 'future', ok: future === 0 && duplicates === 0, label: `${future} future-dated, ${duplicates} duplicates` },
    { id: 'debt', ok: payoff.months < 600, label: `debt-free in ${payoff.months} months` },
  ];
}
