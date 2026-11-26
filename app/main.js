// Hearth Ledger: a household budget site on hash routes. The first load is this file, the page list and the
// stylesheet; each page and the household's data are loaded with import() when first needed.
//
//   #/              Overview: this month at a glance
//   #/transactions  the ledger: add, edit, delete, filter, import and export
//   #/budget        planned against actual for every category
//   #/bills         this month's bills calendar, mark a bill paid
//   #/goals         savings goals and what each needs per month
//   #/debts         debt payoff planner: avalanche, snowball, minimums
//   #/reports       six-month trends and where the money went
//   #/guide         the money guide, worked with this household's figures
//   #/settings      household, currency, backup, reset
//
// window.__shotReady is false while a page renders and true once it is on screen.

import { PAGES, renderNav } from './ui/nav.js';

const VIEWS = {
  '': () => import('./views/overview.js'),
  transactions: () => import('./views/transactions.js'),
  budget: () => import('./views/budget.js'),
  bills: () => import('./views/bills.js'),
  goals: () => import('./views/goals.js'),
  debts: () => import('./views/debts.js'),
  reports: () => import('./views/reports.js'),
  guide: () => import('./views/guide.js'),
  settings: () => import('./views/settings.js'),
};

const app = document.getElementById('app');
const nav = document.getElementById('nav');
const picker = document.getElementById('month-pick');
let store = null;
let shown = { month: null };

async function boot() {
  store = await import('./data/store.js');
  const { monthOf, todayIso } = await import('./lib/dates.js');
  shown.month = monthOf(todayIso());
  store.onChange(() => render());
  picker.addEventListener('change', () => { shown.month = picker.value; render(); });
  window.addEventListener('hashchange', () => render(true));
  await render(true);
}

function routeName() {
  const path = location.hash.replace(/^#\/?/, '').split('?')[0].split('/')[0];
  return path in VIEWS ? path : '';
}

async function fillPicker(state) {
  const { monthName, monthOf } = await import('./lib/dates.js');
  const months = [...new Set(state.txns.map((t) => monthOf(t.date)))].sort().reverse();
  if (!months.includes(shown.month)) months.unshift(shown.month);
  picker.innerHTML = months.map((m) => `<option value="${m}" ${m === shown.month ? 'selected' : ''}>${monthName(m)}</option>`).join('');
}

async function render(scroll = false) {
  window.__shotReady = false;
  const name = routeName();
  const state = store.getState();
  renderNav(nav, name);
  document.getElementById('household-name').textContent = state.household.name;
  await fillPicker(state);
  const [{ runChecks }, { renderAudit }, view] = await Promise.all([import('./calc/self-checks.js'), import('./ui/audit-strip.js'), VIEWS[name]()]);
  renderAudit(document.getElementById('audit'), runChecks(state, shown.month));
  const page = PAGES.find((p) => p.path === name);
  document.title = `${page.label} · ${state.household.name} · Hearth Ledger`;
  const ctx = { month: shown.month, store, state, rerender: () => render() };
  app.innerHTML = view.render(ctx);
  view.bind?.(app.firstElementChild, ctx);
  if (scroll) window.scrollTo(0, 0);
  window.__shotReady = true;
}

boot();
