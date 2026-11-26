// Goals: each savings goal with what is saved, what is left, the monthly amount that reaches it by its date, and
// a box to add money now (recorded as a transfer in the ledger).

import { goalPlans } from '../calc/goal-plan.js';
import { chip, meter, section } from '../ui/blocks.js';
import { addMonths, monthName, monthOf, todayIso } from '../lib/dates.js';
import { money, moneyShort, toCents } from '../lib/money.js';
import { esc } from '../lib/html.js';
import { toast } from '../ui/toast.js';

export function render({ state }) {
  const plans = goalPlans(state);
  const saved = plans.reduce((s, g) => s + g.saved, 0);
  const target = plans.reduce((s, g) => s + g.target, 0);
  const needs = state.categories.filter((c) => c.group === 'needs').reduce((s, c) => s + c.plan, 0);
  const emergency = state.accounts.find((a) => a.id === 'emergency')?.balance ?? 0;
  const cards = plans
    .map((g) => {
      const finish = g.monthsAtPlan ? monthName(addMonths(monthOf(todayIso()), g.monthsAtPlan - 1), 'short') : '—';
      return `<article class="goal">
      <div class="row-top"><h3>${esc(g.name)}</h3>${g.left === 0 ? chip('paid', 'Reached') : chip(g.onTrack ? 'ok' : 'ahead', g.onTrack ? 'On track' : 'Behind')}</div>
      <p class="goal-fig"><b>${money(g.saved)}</b> of ${money(g.target)} <span>${Math.round(g.share * 100)}%</span></p>
      ${meter(g.saved, g.target, { status: g.onTrack ? 'ok' : 'ahead' })}
      <dl class="facts"><div><dt>Left</dt><dd>${money(g.left)}</dd></div><div><dt>Due</dt><dd>${g.due ? monthName(g.due, 'short') : 'open'}</dd></div><div><dt>Needs / month</dt><dd>${g.months ? moneyShort(g.needed) : '—'}</dd></div><div><dt>Planned / month</dt><dd>${moneyShort(g.plan)}</dd></div><div><dt>At plan, done</dt><dd>${finish}</dd></div></dl>
      <div class="add-row"><input data-amt="${g.id}" inputmode="decimal" placeholder="Amount" aria-label="Add to ${esc(g.name)}"><button class="btn small primary" data-add="${g.id}">Add money</button></div>
    </article>`;
    })
    .join('');
  return `<div class="page goals">
  <div class="page-head"><div><h1>Savings goals</h1><p class="lede">${money(saved)} saved toward ${money(target)} across ${plans.length} goals. The emergency fund covers <b>${(emergency / needs).toFixed(1)} months</b> of needs (${moneyShort(needs)}/mo); 3 months is the usual first target, 6 if one income is irregular, like Maya's.</p></div></div>
  <div class="goal-grid">${cards}</div>
  ${section('How the monthly amount is worked out', '<p>Needs per month = what is left ÷ months until the due month, counting this one. Planned per month is the budget line for the goal. A goal is on track when the plan is at least what it needs; raise its line on the Budget page if it is behind.</p>')}
</div>`;
}

export function bind(root, { store }) {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    const input = root.querySelector(`[data-amt="${b.dataset.add}"]`);
    const cents = toCents(input.value);
    if (!Number.isFinite(cents) || cents <= 0) { input.focus(); input.placeholder = 'Enter an amount'; return; }
    store.contributeToGoal(b.dataset.add, cents, todayIso());
    toast(`Added ${money(cents)} to the goal`);
  });
}
