// Cash-flow chart: income against money out (spending, savings and debt payments) for each month, as SVG.

import { moneyShort } from '../lib/money.js';
import { shortMonth } from '../lib/dates.js';

export function cashFlowChart(summaries, { width = 560, height = 190 } = {}) {
  const pad = { l: 46, r: 8, t: 14, b: 34 };
  const max = Math.max(1, ...summaries.flatMap((s) => [s.income, s.outflow]));
  const top = Math.ceil(max / 100000) * 100000;
  const w = width - pad.l - pad.r;
  const h = height - pad.t - pad.b;
  const slot = w / summaries.length;
  const bar = Math.min(26, slot / 3);
  const y = (v) => pad.t + h - (v / top) * h;
  let out = `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Income and money out by month">`;
  for (let i = 0; i <= 4; i++) {
    const v = (top / 4) * i;
    out += `<line x1="${pad.l}" x2="${width - pad.r}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${pad.l - 6}" y="${y(v) + 4}" class="axis" text-anchor="end">${moneyShort(v).replace('.00', '')}</text>`;
  }
  summaries.forEach((s, i) => {
    const x = pad.l + slot * i + slot / 2;
    out += `<rect x="${x - bar - 1}" y="${y(s.income)}" width="${bar}" height="${y(0) - y(s.income)}" class="bar-in" rx="2"><title>Income ${moneyShort(s.income)}</title></rect>`;
    out += `<rect x="${x + 1}" y="${y(s.outflow)}" width="${bar}" height="${y(0) - y(s.outflow)}" class="bar-out" rx="2"><title>Money out ${moneyShort(s.outflow)}</title></rect>`;
    const net = s.income - s.outflow;
    out += `<text x="${x}" y="${height - 18}" class="axis" text-anchor="middle">${shortMonth(s.month)}</text>`;
    out += `<text x="${x}" y="${height - 4}" class="axis ${net >= 0 ? 'pos' : 'neg'}" text-anchor="middle">${net >= 0 ? '+' : '−'}${moneyShort(Math.abs(net))}</text>`;
  });
  return out + '</svg>';
}
