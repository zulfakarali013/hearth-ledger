// Reports: six months side by side. Income and money out, where the money went this month, each category's
// trend against its plan, and the needs / wants / savings split against the 50/30/20 guide.

import { summarizeMonth } from '../calc/month-summary.js';
import { cashFlowChart } from '../charts/cash-flow.js';
import { donutChart, PALETTE } from '../charts/donut.js';
import { sparkline } from '../charts/sparkline.js';
import { section } from '../ui/blocks.js';
import { monthName, monthsBack, shortMonth } from '../lib/dates.js';
import { money, moneyShort, pct } from '../lib/money.js';
import { esc } from '../lib/html.js';
import { toCsv, download } from '../data/ledger-files.js';

export function render({ state, month }) {
  const months = monthsBack(month, 6);
  const sums = months.map((m) => summarizeMonth(state, m));
  const cur = sums[sums.length - 1];
  const spendCats = state.categories.filter((c) => c.group === 'needs' || c.group === 'wants');
  const slices = spendCats.map((c) => ({ name: c.name, value: cur.byCategory[c.id] || 0 })).filter((s) => s.value > 0).sort((a, b) => b.value - a.value);
  const top = slices.slice(0, 11);
  const rest = slices.slice(11).reduce((s, x) => s + x.value, 0);
  if (rest) top.push({ name: 'Everything else', value: rest });
  const legend = top.map((s, i) => `<li><i class="sw" style="background:${PALETTE[i % PALETTE.length]}"></i>${esc(s.name)}<b>${moneyShort(s.value)}</b><small>${pct(s.value, cur.spending)}%</small></li>`).join('');
  const avgIncome = Math.round(sums.reduce((s, x) => s + x.income, 0) / sums.length);
  const avgOut = Math.round(sums.reduce((s, x) => s + x.outflow, 0) / sums.length);
  const trendRows = state.categories
    .map((c) => {
      const series = sums.map((s) => s.byCategory[c.id] || 0);
      const avg = Math.round(series.reduce((a, b) => a + b, 0) / series.length);
      const diff = avg - c.plan;
      return `<tr><td>${esc(c.name)}</td>${series.map((v) => `<td class="num">${moneyShort(v)}</td>`).join('')}<td class="spark-cell">${sparkline(series)}</td><td class="num"><b>${moneyShort(avg)}</b></td><td class="num ${diff > 0 ? 'neg' : 'pos'}">${diff > 0 ? '+' : diff < 0 ? '−' : ''}${moneyShort(Math.abs(diff))}</td></tr>`;
    })
    .join('');
  const split = ['needs', 'wants', 'savings'].map((g, i) => {
    const v = g === 'savings' ? cur.byGroup.savings + cur.byGroup.debt : cur.byGroup[g];
    const target = [50, 30, 20][i];
    const share = pct(v, cur.income);
    return `<li><div class="row-top"><b>${g === 'savings' ? 'Savings & debt' : g[0].toUpperCase() + g.slice(1)}</b><span>${share}% <small>guide ${target}%</small></span></div><span class="meter ${share > target && g !== 'savings' ? 'over' : 'ok'}"><span style="width:${Math.min(100, share)}%"></span><i class="pace" style="left:${target}%"></i></span></li>`;
  });
  return `<div class="page reports">
  <div class="page-head"><div><h1>Reports <small>${monthName(months[0], 'short')} – ${monthName(month, 'short')}</small></h1><p class="lede">Average month: <b>${money(avgIncome)}</b> in, <b>${money(avgOut)}</b> out, <b>${money(avgIncome - avgOut)}</b> left over. ${month === months[5] ? `${monthName(month)} so far: ${money(cur.spending)} spent on needs and wants.` : ''}</p></div><button class="btn" data-csv>Download 6 months CSV</button></div>
  <div class="grid-2">
    ${section('Income and money out', cashFlowChart(sums) + '<p class="legend"><i class="sw in"></i>Income <i class="sw out"></i>Money out · net under each month</p>')}
    ${section(`Where the money went, ${shortMonth(month)}`, `<div class="donut-wrap">${donutChart(top)}<ul class="donut-legend">${legend}</ul></div>`)}
  </div>
  <div class="grid-2 wide-first">
    ${section('Every category, month by month', `<div class="table-wrap"><table class="trend"><thead><tr><th>Category</th>${months.map((m) => `<th class="num">${shortMonth(m)}</th>`).join('')}<th>Trend</th><th class="num">Avg</th><th class="num">vs plan</th></tr></thead><tbody>${trendRows}</tbody></table></div>`)}
    ${section('50/30/20 check this month', `<ul class="stack">${split.join('')}</ul><p class="muted">The guide: about half of take-home pay on needs, under a third on wants, at least a fifth to savings and extra debt payments. Childcare years often push needs past 50%; the fix is usually wants, not needs.</p>`)}
  </div>
</div>`;
}

export function bind(root, { state, month }) {
  root.querySelector('[data-csv]').addEventListener('click', () => {
    const from = monthsBack(month, 6)[0];
    const name = (id) => (id === 'income' ? 'Income' : state.categories.find((c) => c.id === id)?.name || id);
    download(`hearth-ledger-${from}-to-${month}.csv`, toCsv(state.txns.filter((t) => t.date.slice(0, 7) >= from && t.date.slice(0, 7) <= month), name));
  });
}
