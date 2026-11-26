// Savings goals: what is left, the months until the due date, the monthly amount that reaches it on time, and
// whether the monthly plan for its category already covers that.

import { monthOf, todayIso } from '../lib/dates.js';

function monthsUntil(fromMonth, toMonth) {
  const [y1, m1] = fromMonth.split('-').map(Number);
  const [y2, m2] = toMonth.split('-').map(Number);
  return (y2 - y1) * 12 + (m2 - m1) + 1;
}

export function goalPlans(state, today = todayIso()) {
  const now = monthOf(today);
  const planOf = Object.fromEntries(state.categories.map((c) => [c.id, c.plan]));
  return state.goals.map((g) => {
    const left = Math.max(0, g.target - g.saved);
    const months = g.due ? Math.max(1, monthsUntil(now, g.due)) : null;
    const plan = planOf[g.category] || 0;
    const needed = months ? Math.ceil(left / months) : plan;
    const monthsAtPlan = plan > 0 ? Math.ceil(left / plan) : null;
    const onTrack = left === 0 || (months ? plan >= needed : plan > 0);
    return { ...g, left, months, needed, plan, monthsAtPlan, onTrack, share: g.target ? g.saved / g.target : 0 };
  });
}
