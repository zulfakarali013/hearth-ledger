// Budget: the monthly plan for every category against what the ledger shows spent, grouped into needs, wants,
// savings and debt. Plans are edited in place; the zero-based line shows whether every dollar has a job.

import { budgetRows, groupTotals, monthProgress, unassigned } from '../calc/budget-status.js';
import { summarizeMonth, plannedIncome } from '../calc/month-summary.js';
import { sparkline } from '../charts/sparkline.js';
import { chip, meter, section } from '../ui/blocks.js';
import { monthName, monthsBack } from '../lib/dates.js';
import { money, moneyShort, toCents } from '../lib/money.js';
import { esc } from '../lib/html.js';
import { toast } from '../ui/toast.js';

export function render({ state, month }) {
  const rows = budgetRows(state, month);
  const totals = groupTotals(rows);
  const progress = monthProgress(month);
  const history = monthsBack(month, 6).map((m) => summarizeMonth(state, m));
  const income = plannedIncome(state);
  const free = unassigned(state);
  const split = ['needs', 'wants', 'savings', 'debt'].map((g) => ({ g, share: Math.round(((totals[g]?.plan || 0) / income) * 100) }));

  const body = state.groups
    .map((g) => {
      const t = totals[g.id];
      const lines = rows
        .filter((r) => r.group === g.id)
        .map((r) => {
          const series = history.map((h) => h.byCategory[r.id] || 0);
          const avg = Math.round(series.slice(0, -1).reduce((a, b) => a + b, 0) / 5);
          return `<tr><td><b>${esc(r.name)}</b>${r.fixed ? ' <span class="tag">fixed</span>' : ''}</td>
          <td class="num"><input class="plan-in" data-plan="${r.id}" inputmode="decimal" value="${(r.plan / 100).toFixed(0)}" aria-label="Plan for ${esc(r.name)}"></td>
          <td class="num">${money(r.actual)}</td><td class="num ${r.left < 0 ? 'neg' : ''}">${r.left < 0 ? '−' : ''}${money(Math.abs(r.left))}</td>
          <td class="meter-cell">${meter(r.actual, r.plan, { progress: r.fixed ? null : progress, status: r.status })}</td>
          <td>${chip(r.status)}</td><td class="num spark-cell" title="5-month average ${moneyShort(avg)}">${sparkline(series)}<small>${moneyShort(avg)}</small></td>
          <td><button class="btn small ghost" data-avg="${r.id}" data-v="${avg}" title="Set the plan to the 5-month average">Use avg</button></td></tr>`;
        })
        .join('');
      return `<tbody><tr class="group-row"><th colspan="2">${g.name} <small>${g.note}</small></th><th class="num">${money(t.actual)}</th><th class="num">${money(t.plan - t.actual)}</th><th colspan="4">${moneyShort(t.plan)} planned · ${Math.round((t.plan / income) * 100)}% of income</th></tr>${lines}</tbody>`;
    })
    .join('');

  return `<div class="page budget">
  <div class="page-head"><div><h1>Budget <small>${monthName(month)}</small></h1><p class="lede">A zero-based plan: planned income minus every category's plan should be $0, so every dollar has a job before the month starts. The marker on each bar is today; a day-to-day category past it is spending ahead of pace.</p></div></div>
  <div class="zero ${free === 0 ? 'ok' : 'warn'}"><span>Planned income <b>${money(income)}</b></span><span>− planned <b>${money(income - free)}</b></span><span>= <b>${money(free)}</b> ${free === 0 ? 'unassigned: every dollar has a job' : free > 0 ? 'left to assign' : 'over-assigned: cut a plan'}</span>
  <span class="split">${split.map((x) => `<i class="sw ${x.g}"></i>${x.g} ${x.share}%`).join(' ')}</span></div>
  ${section('Plan against actual', `<div class="table-wrap"><table class="budget-table"><thead><tr><th>Category</th><th class="num">Plan $</th><th class="num">Spent</th><th class="num">Left</th><th>Progress</th><th>Status</th><th class="num">6 months</th><th></th></tr></thead>${body}</table></div>`)}
</div>`;
}

export function bind(root, { store, state }) {
  root.querySelectorAll('[data-plan]').forEach((el) =>
    el.addEventListener('change', () => {
      const cents = toCents(el.value);
      if (!Number.isFinite(cents)) { el.value = ''; return; }
      store.setPlan(el.dataset.plan, cents);
      toast(`Plan for ${state.categories.find((c) => c.id === el.dataset.plan).name}: ${money(cents)}`);
    }),
  );
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-avg]');
    if (!b) return;
    store.setPlan(b.dataset.avg, Number(b.dataset.v));
    toast(`Plan set to the 5-month average, ${money(Number(b.dataset.v))}`);
  });
}
