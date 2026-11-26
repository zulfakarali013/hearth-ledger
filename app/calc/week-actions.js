// "Do this week": the few concrete things this household should do now, picked from its own figures (an overdue
// bill, a category running ahead of pace, a goal falling behind, where an extra debt payment saves most).

import { billSchedule } from './bill-schedule.js';
import { budgetRows, monthProgress } from './budget-status.js';
import { goalPlans } from './goal-plan.js';
import { comparePlans } from './debt-payoff.js';
import { monthName, monthOf, todayIso } from '../lib/dates.js';
import { money, moneyShort } from '../lib/money.js';
import { esc } from '../lib/html.js';

export function weekActions(state, month, today = todayIso()) {
  const out = [];
  for (const b of billSchedule(state, monthOf(today), today)) {
    if (b.status === 'overdue') out.push({ title: `Pay ${esc(b.payee)} (${money(b.amount)})`, detail: `Was due ${-b.days} day${b.days === -1 ? '' : 's'} ago. Mark it paid on Bills once it has gone out.` });
  }
  const progress = monthProgress(month, today);
  const ahead = budgetRows(state, month).filter((r) => r.status === 'ahead' || r.status === 'over').sort((a, b) => b.used - a.used);
  for (const r of ahead.slice(0, 2)) {
    const over = Math.round(r.actual - r.plan * progress);
    out.push({
      title: `${esc(r.name)}: ${r.status === 'over' ? `${moneyShort(-r.left)} over plan` : `${moneyShort(over)} ahead of pace`}`,
      detail: r.status === 'over' ? `Move ${moneyShort(-r.left)} from a category with room, so the plan still adds up.` : `${moneyShort(r.left)} left for the rest of the month; hold back to stay on plan.`,
    });
  }
  for (const g of goalPlans(state, today).filter((x) => !x.onTrack).slice(0, 1)) {
    out.push({ title: `${esc(g.name)} needs ${moneyShort(g.needed)}/mo`, detail: `The plan puts in ${moneyShort(g.plan)}; ${moneyShort(g.left)} still to save by ${monthName(g.due, 'short')}.` });
  }
  if (state.debts.length && state.debtExtra > 0) {
    const p = comparePlans(state.debts, state.debtExtra);
    const first = [...state.debts].sort((a, b) => b.apr - a.apr)[0];
    out.push({ title: `Send the extra ${moneyShort(state.debtExtra)} to ${esc(first.name)}`, detail: `Highest rate (${first.apr}% APR). Saves ${moneyShort(p.minimums.totalInterest - p.avalanche.totalInterest)} interest against minimums only.` });
  }
  if (!out.length) out.push({ title: 'Nothing urgent', detail: 'Every bill is paid and every category is on plan.' });
  return out.slice(0, 5);
}
