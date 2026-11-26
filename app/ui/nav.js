// The page list: the top navigation on a desktop and the bottom tab bar on a phone. Each page is a hash route.

export const PAGES = [
  { path: '', label: 'Overview', short: 'Home' },
  { path: 'transactions', label: 'Transactions', short: 'Ledger' },
  { path: 'budget', label: 'Budget', short: 'Budget' },
  { path: 'bills', label: 'Bills', short: 'Bills' },
  { path: 'goals', label: 'Goals', short: 'Goals' },
  { path: 'debts', label: 'Debt payoff', short: 'Debts' },
  { path: 'reports', label: 'Reports', short: 'Reports' },
  { path: 'guide', label: 'Money guide', short: 'Guide' },
  { path: 'settings', label: 'Settings', short: 'Settings' },
];

export function renderNav(nav, current) {
  nav.innerHTML = PAGES.map(
    (p) => `<a href="#/${p.path}" class="${p.path === current ? 'on' : ''}" ${p.path === current ? 'aria-current="page"' : ''}><span class="long">${p.label}</span><span class="short">${p.short}</span></a>`,
  ).join('');
}
