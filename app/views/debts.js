// Debt payoff planner: every debt, an extra monthly payment the household chooses, and avalanche, snowball and
// minimums-only side by side: months to debt-free, interest paid, the order debts clear, and the balance chart.

import { comparePlans } from '../calc/debt-payoff.js';
import { payoffLines, PLAN_COLORS } from '../charts/payoff-lines.js';
import { section } from '../ui/blocks.js';
import { addMonths, monthName, monthOf, todayIso } from '../lib/dates.js';
import { money, moneyShort, toCents } from '../lib/money.js';
import { esc } from '../lib/html.js';

const NAMES = { avalanche: 'Avalanche (highest rate first)', snowball: 'Snowball (smallest balance first)', minimums: 'Minimums only' };

export function render({ state }) {
  const plans = comparePlans(state.debts, state.debtExtra);
  const now = monthOf(todayIso());
  const when = (m) => monthName(addMonths(now, m), 'short');
  const total = state.debts.reduce((s, d) => s + d.balance, 0);
  const debtRows = state.debts
    .map((d) => {
      const monthlyInterest = Math.round((d.balance * d.apr) / 1200);
      const chosen = plans[state.debtMethod].debts.find((x) => x.id === d.id);
      return `<tr><td><b>${esc(d.name)}</b></td><td class="num">${money(d.balance)}</td><td class="num">${d.apr}%</td><td class="num">${money(d.minimum)}</td><td class="num">${money(monthlyInterest)}</td><td class="num">${when(chosen.paidOffMonth)}</td></tr>`;
    })
    .join('');
  const planCards = Object.entries(plans)
    .map(([k, p]) => `<div class="plan-card ${k === state.debtMethod ? 'chosen' : ''}"><i class="sw" style="background:${PLAN_COLORS[k]}"></i><h3>${NAMES[k]}</h3><p class="big">${when(p.months)}</p><p>${p.months} months · interest <b>${money(p.totalInterest)}</b></p><p class="muted">${k === 'minimums' ? 'No extra payment' : `${moneyShort(p.monthlyBudget)}/mo in total`}</p><ol class="order">${[...p.debts].sort((a, b) => a.paidOffMonth - b.paidOffMonth).map((d) => `<li>${esc(d.name.split(' (')[0])} · ${when(d.paidOffMonth)}</li>`).join('')}</ol></div>`)
    .join('');
  const saved = plans.minimums.totalInterest - plans[state.debtMethod].totalInterest;
  return `<div class="page debts">
  <div class="page-head"><div><h1>Debt payoff planner</h1><p class="lede">${money(total)} owed across ${state.debts.length} debts. Paying <b>${money(state.debtExtra)}</b> a month on top of the minimums with the ${state.debtMethod} method clears it all by <b>${when(plans[state.debtMethod].months)}</b> and saves <b>${money(saved)}</b> in interest, ${plans.minimums.months - plans[state.debtMethod].months} months sooner than minimums only.</p></div></div>
  <div class="controls card"><label>Extra each month $<input data-extra inputmode="decimal" value="${(state.debtExtra / 100).toFixed(0)}"></label><input type="range" min="0" max="1000" step="25" value="${state.debtExtra / 100}" data-range aria-label="Extra payment"><div class="seg">${['avalanche', 'snowball'].map((m) => `<label><input type="radio" name="method" value="${m}" ${m === state.debtMethod ? 'checked' : ''}> ${m[0].toUpperCase() + m.slice(1)}</label>`).join('')}</div></div>
  <div class="plan-cards">${planCards}</div>
  <div class="grid-2">
    ${section('Total owed, month by month', payoffLines(plans) + `<p class="legend">${Object.keys(plans).map((k) => `<i class="sw" style="background:${PLAN_COLORS[k]}"></i>${k}`).join(' ')}</p>`)}
    ${section('Your debts', `<div class="table-wrap"><table><thead><tr><th>Debt</th><th class="num">Balance</th><th class="num">APR</th><th class="num">Minimum</th><th class="num">Interest / mo</th><th class="num">Paid off</th></tr></thead><tbody>${debtRows}</tbody></table></div><p class="muted">Avalanche pays the least interest. Snowball clears a debt sooner, which keeps some families going. Either beats minimums by a wide margin.</p>`)}
  </div>
</div>`;
}

export function bind(root, { store, state }) {
  const extra = root.querySelector('[data-extra]');
  const range = root.querySelector('[data-range]');
  const method = () => root.querySelector('[name="method"]:checked').value;
  extra.addEventListener('change', () => { const c = toCents(extra.value); if (Number.isFinite(c)) store.setDebtPlan(c, method()); });
  range.addEventListener('change', () => store.setDebtPlan(Number(range.value) * 100, method()));
  root.querySelectorAll('[name="method"]').forEach((r) => r.addEventListener('change', () => store.setDebtPlan(state.debtExtra, method())));
}
