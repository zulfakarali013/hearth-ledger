// One month of the ledger summed up: income, spending by category and group, savings, debt payments and the
// savings rate. Spending is reported as positive cents.

import { monthOf } from '../lib/dates.js';

export function txnsIn(state, month) {
  return state.txns.filter((t) => monthOf(t.date) === month);
}

export function summarizeMonth(state, month) {
  const groupOf = Object.fromEntries(state.categories.map((c) => [c.id, c.group]));
  const byCategory = {};
  const byGroup = { needs: 0, wants: 0, savings: 0, debt: 0 };
  let income = 0;
  let count = 0;
  for (const t of txnsIn(state, month)) {
    count++;
    if (t.category === 'income') { income += t.amount; continue; }
    const spent = -t.amount;
    byCategory[t.category] = (byCategory[t.category] || 0) + spent;
    const g = groupOf[t.category];
    if (g) byGroup[g] += spent;
  }
  const outflow = byGroup.needs + byGroup.wants + byGroup.savings + byGroup.debt;
  return {
    month,
    count,
    income,
    byCategory,
    byGroup,
    spending: byGroup.needs + byGroup.wants,
    outflow,
    net: income - outflow,
    savingsRate: income ? Math.round((byGroup.savings / income) * 1000) / 10 : 0,
  };
}

/** Planned monthly income from the paydays list. */
export function plannedIncome(state) {
  return state.incomes.reduce((s, i) => s + i.amount, 0);
}

export function plannedTotal(state) {
  return state.categories.reduce((s, c) => s + c.plan, 0);
}
