// Money guide: short, practical articles for running a household budget, each worked with this household's own
// figures, plus a monthly money checklist whose ticks are saved.

import { summarizeMonth, plannedIncome } from '../calc/month-summary.js';
import { comparePlans } from '../calc/debt-payoff.js';
import { section } from '../ui/blocks.js';
import { addMonths, monthName } from '../lib/dates.js';
import { money, moneyShort } from '../lib/money.js';

const CHECKLIST = [
  ['payday', 'On payday, move savings first (emergency, car, trip, IRA)'],
  ['bills', 'Check every bill on the Bills page went out, mark hand-paid ones'],
  ['receipts', 'Add cash and card spending the same day (2 minutes)'],
  ['review', 'Sunday: open the Budget, look for "Ahead of pace"'],
  ['subs', 'Cancel one subscription nobody used this month'],
  ['card', 'Pay the credit card in full or with the planned extra'],
  ['plan', 'Last day: set next month\'s plan to $0 unassigned'],
  ['backup', 'Download a backup from Settings'],
];

export function render({ state, month }) {
  const s = summarizeMonth(state, addMonths(month, -1));
  const income = plannedIncome(state);
  const needs = state.categories.filter((c) => c.group === 'needs').reduce((a, c) => a + c.plan, 0);
  const wants = state.categories.filter((c) => c.group === 'wants').reduce((a, c) => a + c.plan, 0);
  const subs = state.bills.filter((b) => b.category === 'subscriptions').reduce((a, b) => a + b.amount, 0);
  const plans = comparePlans(state.debts, state.debtExtra);
  const card = state.debts.find((d) => d.id === 'card');
  const grocery = state.categories.find((c) => c.id === 'groceries');
  const done = CHECKLIST.filter(([k]) => state.checklist[`${month}:${k}`]).length;
  const articles = [
    ['Start here: a zero-based plan', `Write down the take-home pay you expect (${money(income)} a month here, from two paychecks and Maya's invoices) and give every dollar a category until the plan reaches $0. Plan irregular income at its low month (${moneyShort(state.incomes.find((i) => i.varies)?.varies[0] || 0)}), and put anything above it straight into savings.`],
    ['Needs, wants and savings', `Needs are planned at ${money(needs)} (${Math.round((needs / income) * 100)}% of income), wants at ${money(wants)} (${Math.round((wants / income) * 100)}%). Childcare is the reason needs run high; it ends, so plan now where that ${moneyShort(62000)} a month goes when Sofia starts school.`],
    ['Build the emergency fund first', `Three months of needs is ${money(needs * 3)}. Keep it in a separate savings account, not checking, so it is not spent by accident. Only use it for a job loss, a medical bill or a car that stops: not for planned costs like gifts or holidays, which get their own goals.`],
    ['Which debt to pay first', `Pay every minimum, then put every extra dollar on the highest rate: the ${card ? `${card.name} at ${card.apr}%` : 'card'} costs ${card ? money(Math.round((card.balance * card.apr) / 1200)) : ''} a month in interest alone. With ${moneyShort(state.debtExtra)} extra a month, avalanche saves ${money(plans.minimums.totalInterest - plans.avalanche.totalInterest)} against minimums and finishes in ${plans.avalanche.months} months.`],
    ['Cut groceries without eating worse', `The plan is ${money(grocery.plan)} for four people. Plan 5 dinners a week from what is on sale, shop once with a list, buy store brands and freeze the bread. Last month the ledger shows ${money(s.byCategory.groceries || 0)} on groceries and ${money(s.byCategory.dining || 0)} eating out: shifting two takeaways a month to home meals frees about ${moneyShort(5000)}.`],
    ['Bills and subscriptions', `Put fixed bills on autopay a few days after payday, and keep variable ones (power, gas) by hand so a big bill is seen before it goes. Subscriptions here are ${money(subs)} a month, ${money(subs * 12)} a year: review them every quarter.`],
    ['Sinking funds for the expenses that are not monthly', 'Car registration, school shoes, birthdays and December all come every year. Divide each yearly cost by 12 and save it monthly in a goal, so it is a planned transfer, not a surprise on the card.'],
    ['When a month goes wrong', 'Do not abandon the plan. Move money from a category with room into the one that is over, so the plan still adds up, and write down why. Two months over in the same category means the plan is wrong, not the family: raise it and lower another.'],
  ];
  return `<div class="page guide">
  <div class="page-head"><div><h1>Money guide</h1><p class="lede">Eight short guides for running a household budget, each worked out with this household's own figures, and the monthly checklist. Not financial advice: a plan you can act on today.</p></div></div>
  <div class="grid-2 wide-first">
    <div class="articles">${articles.map(([h, p], i) => `<article class="card art"><h2><span class="num-badge">${i + 1}</span>${h}</h2><p>${p}</p></article>`).join('')}</div>
    ${section(`Monthly checklist, ${monthName(month, 'short')} · ${done}/${CHECKLIST.length}`, `<ul class="checklist">${CHECKLIST.map(([k, t]) => `<li><label><input type="checkbox" data-check="${month}:${k}" ${state.checklist[`${month}:${k}`] ? 'checked' : ''}> ${t}</label></li>`).join('')}</ul>`)}
  </div>
</div>`;
}

export function bind(root, { store }) {
  root.querySelectorAll('[data-check]').forEach((el) => el.addEventListener('change', () => store.toggleChecklist(el.dataset.check)));
}
