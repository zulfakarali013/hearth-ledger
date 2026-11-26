// Debt payoff simulation, month by month: every debt gets its minimum, and the extra payment (plus each paid-off
// debt's freed minimum) goes to one target: highest APR first (avalanche) or smallest balance first (snowball).

export function simulatePayoff(debts, extra, method) {
  const list = debts.map((d) => ({ ...d, left: d.balance, paidOffMonth: null, interest: 0 }));
  const order = () =>
    list
      .filter((d) => d.left > 0)
      .sort((a, b) => (method === 'snowball' ? a.left - b.left : b.apr - a.apr || a.left - b.left));
  const budget = list.reduce((s, d) => s + d.minimum, 0) + extra;
  const balances = [list.reduce((s, d) => s + d.left, 0)];
  let month = 0;
  let totalInterest = 0;
  while (list.some((d) => d.left > 0) && month < 600) {
    month++;
    for (const d of list) {
      if (d.left <= 0) continue;
      const interest = Math.round((d.left * d.apr) / 1200);
      d.left += interest;
      d.interest += interest;
      totalInterest += interest;
    }
    let pool = budget;
    for (const d of list) {
      if (d.left <= 0) continue;
      const pay = Math.min(d.minimum, d.left);
      d.left -= pay;
      pool -= pay;
    }
    for (const d of order()) {
      if (pool <= 0) break;
      const pay = Math.min(pool, d.left);
      d.left -= pay;
      pool -= pay;
    }
    for (const d of list) if (d.left <= 0 && d.paidOffMonth === null) d.paidOffMonth = month;
    balances.push(list.reduce((s, d) => s + Math.max(0, d.left), 0));
  }
  return { months: month, totalInterest, debts: list, balances, monthlyBudget: budget };
}

/** Avalanche, snowball and minimums-only side by side for the same extra payment. */
export function comparePlans(debts, extra) {
  return {
    avalanche: simulatePayoff(debts, extra, 'avalanche'),
    snowball: simulatePayoff(debts, extra, 'snowball'),
    minimums: simulatePayoff(debts, 0, 'avalanche'),
  };
}
