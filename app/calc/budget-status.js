// Planned against actual for every category in a month, with a pace check: in the current month a category is
// "ahead of pace" when it has used more of its plan than the share of the month already gone.

import { summarizeMonth, plannedIncome, plannedTotal } from './month-summary.js';
import { daysInMonth, monthOf, todayIso } from '../lib/dates.js';

// Categories paid once a month in full are judged on the total, not on pace.
const FIXED = new Set(['housing', 'internet', 'insurance', 'childcare', 'subscriptions', 'card', 'car-loan', 'student-loan', 'dental', 'emergency', 'car-fund', 'holiday', 'retirement']);

export function monthProgress(month, today = todayIso()) {
  if (month < monthOf(today)) return 1;
  if (month > monthOf(today)) return 0;
  return Number(today.slice(8, 10)) / daysInMonth(month);
}

export function budgetRows(state, month) {
  const s = summarizeMonth(state, month);
  const progress = monthProgress(month);
  return state.categories.map((c) => {
    const actual = s.byCategory[c.id] || 0;
    const used = c.plan ? actual / c.plan : actual > 0 ? 2 : 0;
    let status = 'ok';
    if (actual > c.plan) status = 'over';
    else if (!FIXED.has(c.id) && progress < 1 && used > progress + 0.12) status = 'ahead';
    return { ...c, actual, left: c.plan - actual, used, status, fixed: FIXED.has(c.id) };
  });
}

export function groupTotals(rows) {
  const out = {};
  for (const r of rows) {
    out[r.group] ??= { plan: 0, actual: 0 };
    out[r.group].plan += r.plan;
    out[r.group].actual += r.actual;
  }
  return out;
}

/** Zero-based check: planned income minus everything planned. 0 means every dollar has a job. */
export function unassigned(state) {
  return plannedIncome(state) - plannedTotal(state);
}

/** What is left in the day-to-day categories, spread over the days left this month. */
export function safeToSpend(state, month, today = todayIso()) {
  const rows = budgetRows(state, month).filter((r) => !r.fixed && r.group !== 'debt');
  const left = rows.reduce((s, r) => s + Math.max(0, r.left), 0);
  const daysLeft = monthOf(today) === month ? daysInMonth(month) - Number(today.slice(8, 10)) + 1 : daysInMonth(month);
  return { left, daysLeft, perDay: Math.floor(left / Math.max(1, daysLeft)) };
}
