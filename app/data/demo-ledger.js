// Builds the demo household's ledger: six months of real-looking transactions ending today, from the recurring
// bills, paydays, savings transfers and everyday spending in demo-household.js. Seeded, so every visit matches.

import { bills, everyday, incomes, transfers } from './demo-household.js';
import { centsBetween, pick, seededRandom } from '../lib/seeded-random.js';
import { addMonths, dayIn, daysInMonth, monthOf, todayIso } from '../lib/dates.js';

const ONE_OFFS = [
  // [months before now, day, payee, category, dollars]
  [5, 21, 'Back-to-school shoes & supplies', 'kids', -214.37],
  [4, 9, 'State car registration', 'transport', -168.0],
  [3, 27, 'Halloween costumes', 'personal', -61.4],
  [2, 12, 'Tax refund (state)', 'income', 412.0],
  [1, 6, 'Urgent care visit', 'health', -95.0],
];

export function buildDemoLedger(today = todayIso()) {
  const rand = seededRandom(20261126);
  const nowMonth = monthOf(today);
  const out = [];
  let n = 0;
  const add = (date, payee, category, amount, extra = {}) => {
    if (date > today) return;
    out.push({ id: `t${++n}`, date, payee, category, amount, account: 'checking', ...extra });
  };

  for (let back = 5; back >= 0; back--) {
    const month = addMonths(nowMonth, -back);
    for (const inc of incomes) {
      const amount = inc.varies ? centsBetween(rand, inc.varies[0] / 100, inc.varies[1] / 100) : inc.amount;
      add(dayIn(month, inc.day), inc.payee, 'income', amount, { bill: inc.id });
    }
    for (const bill of bills) {
      // This month the water bill is left unpaid, so the bills page shows a real overdue item.
      if (back === 0 && bill.id === 'water') continue;
      const amount = bill.varies ? centsBetween(rand, bill.varies[0] / 100, bill.varies[1] / 100) : bill.amount;
      add(dayIn(month, bill.day), bill.payee, bill.category, -amount, { bill: bill.id });
    }
    for (const t of transfers) add(dayIn(month, t.day), t.payee, t.category, -t.amount);
    for (const [category, payees, trips, lo, hi] of everyday) {
      const days = daysInMonth(month);
      for (let i = 0; i < trips; i++) {
        const day = 1 + Math.floor(((i + rand()) / trips) * days);
        add(dayIn(month, day), pick(rand, payees), category, -centsBetween(rand, lo, hi));
      }
    }
    for (const [ago, day, payee, category, dollars] of ONE_OFFS) {
      if (ago === back) add(dayIn(month, day), payee, category, Math.round(dollars * 100));
    }
  }
  out.sort((a, b) => (a.date === b.date ? a.id.localeCompare(b.id, 'en', { numeric: true }) : a.date.localeCompare(b.date)));
  return out;
}
