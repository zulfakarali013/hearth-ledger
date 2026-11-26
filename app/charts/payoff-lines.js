// Debt balance over time for each payoff plan, one line per plan, as SVG.

import { moneyShort } from '../lib/money.js';

const COLORS = { avalanche: '#2f5d50', snowball: '#c8643b', minimums: '#9a8f80' };

export function payoffLines(plans, { width = 560, height = 200 } = {}) {
  const pad = { l: 52, r: 10, t: 12, b: 26 };
  const months = Math.max(...Object.values(plans).map((p) => p.balances.length - 1));
  const top = Math.max(...Object.values(plans).map((p) => p.balances[0]));
  const x = (m) => pad.l + (m / months) * (width - pad.l - pad.r);
  const y = (v) => pad.t + (1 - v / top) * (height - pad.t - pad.b);
  let out = `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Total debt by month for each plan">`;
  for (let i = 0; i <= 4; i++) {
    const v = (top / 4) * i;
    out += `<line x1="${pad.l}" x2="${width - pad.r}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${pad.l - 6}" y="${y(v) + 4}" class="axis" text-anchor="end">${moneyShort(v)}</text>`;
  }
  for (let yr = 12; yr <= months; yr += 12) out += `<text x="${x(yr)}" y="${height - 8}" class="axis" text-anchor="middle">yr ${yr / 12}</text>`;
  for (const [name, plan] of Object.entries(plans)) {
    const pts = plan.balances.map((v, m) => `${x(m).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    out += `<polyline points="${pts}" fill="none" stroke="${COLORS[name]}" stroke-width="${name === 'minimums' ? 2 : 3}" ${name === 'minimums' ? 'stroke-dasharray="5 4"' : ''}/>`;
  }
  return out + '</svg>';
}

export const PLAN_COLORS = COLORS;
