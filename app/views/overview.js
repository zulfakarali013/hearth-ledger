// Overview: the selected month at a glance. Figures, the budget by group, what needs doing this week, bills due
// soon, the six-month cash flow, goals and the latest transactions, all computed from the ledger.

import { summarizeMonth } from '../calc/month-summary.js';
import { budgetRows, groupTotals, monthProgress, safeToSpend } from '../calc/budget-status.js';
import { nextBills } from '../calc/bill-schedule.js';
import { goalPlans } from '../calc/goal-plan.js';
import { simulatePayoff } from '../calc/debt-payoff.js';
import { cashFlowChart } from '../charts/cash-flow.js';
import { amountCell, chip, kpi, meter, section } from '../ui/blocks.js';
import { addMonths, daysInMonth, monthName, monthOf, monthsBack, niceDate, todayIso } from '../lib/dates.js';
import { money, moneyShort } from '../lib/money.js';
import { esc } from '../lib/html.js';
import { toast } from '../ui/toast.js';
import { weekActions } from '../calc/week-actions.js';

export function render({ state, month }) {
  const today = todayIso();
  const s = summarizeMonth(state, month);
  const rows = budgetRows(state, month);
  const groups = groupTotals(rows);
  const progress = monthProgress(month);
  const safe = safeToSpend(state, month);
  const payoff = simulatePayoff(state.debts, state.debtExtra, state.debtMethod);
  const freeMonth = monthName(addMonths(monthOf(today), payoff.months), 'short');
  const flexPlan = rows.filter((r) => !r.fixed && r.group !== 'debt').reduce((a, r) => a + r.plan, 0);
  const isNow = month === monthOf(today);
  const dayNote = isNow ? `day ${Number(today.slice(8))} of ${daysInMonth(month)}` : 'closed month';
  const summaries = monthsBack(month, 6).map((m) => summarizeMonth(state, m));
  const bills = nextBills(state, 14);
  const goals = goalPlans(state);
  const recent = state.txns.filter((t) => monthOf(t.date) === month).slice(-6).reverse();

  const groupRows = state.groups
    .map((g) => {
      const t = groups[g.id] || { plan: 0, actual: 0 };
      const st = t.actual > t.plan ? 'over' : 'ok';
      return `<li><div class="row-top"><b>${g.name}</b><span>${moneyShort(t.actual)} <small>of ${moneyShort(t.plan)}</small></span></div>${meter(t.actual, t.plan, { progress: isNow ? progress : null, status: st })}<small class="muted">${s.income ? Math.round((t.actual / s.income) * 100) : 0}% of income · target ${g.target ? g.target + '%' : 'with savings'}</small></li>`;
    })
    .join('');

  const billList = bills.length
    ? bills.map((b) => `<li class="bill-line"><span class="when ${b.status}">${b.days < 0 ? `${-b.days}d late` : b.days === 0 ? 'today' : `in ${b.days}d`}</span><span class="who"><b>${esc(b.payee)}</b><small>${niceDate(b.due)}${b.autopay ? ' · autopay' : ''}</small></span><span class="amt out">${money(b.amountDue)}</span>${b.status === 'overdue' || !b.autopay ? `<button class="btn small" data-pay="${b.id}" data-due="${b.due}">Mark paid</button>` : chip('upcoming', 'Auto')}</li>`).join('')
    : '<li class="muted">No bills due in the next 14 days.</li>';

  const goalList = goals
    .map((g) => `<li><div class="row-top"><b>${esc(g.name)}</b><span>${Math.round(g.share * 100)}%</span></div>${meter(g.saved, g.target, { status: g.onTrack ? 'ok' : 'ahead' })}<small class="muted">${moneyShort(g.saved)} of ${moneyShort(g.target)}${g.months ? ` · needs ${moneyShort(g.needed)}/mo` : ''}</small></li>`)
    .join('');

  const recentList = recent.map((t) => `<li><span class="who"><b>${esc(t.payee)}</b><small>${niceDate(t.date)} · ${esc(catName(state, t.category))}</small></span>${amountCell(t.amount)}</li>`).join('');

  return `<div class="page overview">
  <div class="page-head"><div><h1>${monthName(month)} <small>${dayNote}</small></h1>
  <p class="lede">${esc(state.household.name)} has brought in <b>${money(s.income)}</b> and sent out <b>${money(s.outflow)}</b>. Day-to-day categories have <b>${money(safe.left)}</b> left of ${moneyShort(flexPlan)}${isNow ? `: about <b>${money(safe.perDay)} a day</b> for the ${safe.daysLeft} days left` : ''}.</p></div>
  <a class="btn" href="#/budget">Open the budget →</a></div>
  <div class="kpis">
    ${kpi('Income', money(s.income), `${s.count} transactions`)}
    ${kpi('Money out', money(s.outflow), `${money(s.spending)} spent`)}
    ${kpi('Left to spend', money(safe.left), 'day-to-day categories', safe.left > 0 ? 'good' : 'bad')}
    ${kpi('Safe per day', isNow ? money(safe.perDay) : '—', isNow ? `${safe.daysLeft} days left` : 'month closed')}
    ${kpi('Savings rate', `${s.savingsRate}%`, `${moneyShort(s.byGroup.savings)} saved`, s.savingsRate >= 10 ? 'good' : '')}
    ${kpi('Debt-free', freeMonth, `${payoff.months} months, ${state.debtMethod}`)}
  </div>
  <div class="grid-3">
    ${section('Budget by group', `<ul class="stack">${groupRows}</ul>`, { action: `<a href="#/budget">All ${state.categories.length} categories</a>` })}
    ${section('Do this week', `<ol class="todo">${weekActions(state, month).map((a) => `<li><b>${a.title}</b><small>${a.detail}</small></li>`).join('')}</ol>`)}
    ${section('Bills in the next 14 days', `<ul class="bills-mini">${billList}</ul>`, { action: '<a href="#/bills">Calendar</a>' })}
  </div>
  <div class="grid-3 wide-first">
    ${section('Cash flow, last 6 months', `${cashFlowChart(summaries)}<p class="legend"><i class="sw in"></i>Income <i class="sw out"></i>Money out (spending, savings, debt) · net under each month</p>`, { action: '<a href="#/reports">Reports</a>' })}
    ${section('Savings goals', `<ul class="stack">${goalList}</ul>`, { action: '<a href="#/goals">Goals</a>' })}
    ${section('Latest transactions', `<ul class="recent">${recentList}</ul>`, { action: '<a href="#/transactions?add=1">+ Add</a>' })}
  </div>
</div>`;
}

function catName(state, id) {
  return id === 'income' ? 'Income' : state.categories.find((c) => c.id === id)?.name || id;
}

export function bind(root, { state, store }) {
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pay]');
    if (!btn) return;
    const bill = state.bills.find((b) => b.id === btn.dataset.pay);
    const date = todayIso();
    store.markBillPaid(bill, date, bill.amount, btn.dataset.due.slice(0, 7));
    toast(`Marked ${bill.payee} paid: ${money(bill.amount)}`);
  });
}
