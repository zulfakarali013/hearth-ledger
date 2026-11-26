// Donut chart of where the money went, with a colour per slice and the total in the middle, as SVG.

import { moneyShort } from '../lib/money.js';
import { esc } from '../lib/html.js';

export const PALETTE = ['#2f5d50', '#c8643b', '#d9a441', '#6b8f71', '#8b5e83', '#3f7cac', '#b5543c', '#7a6c5d', '#4f9d8f', '#a3a847', '#c27c9b', '#5d6d7e'];

export function donutChart(slices, { size = 180, label = 'Spent' } = {}) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const r = size / 2 - 12;
  const c = size / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  let out = `<svg class="donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(label)} by category">`;
  slices.forEach((s, i) => {
    const len = (s.value / total) * circ;
    out += `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${PALETTE[i % PALETTE.length]}" stroke-width="22" stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${c} ${c})"><title>${esc(s.name)} ${moneyShort(s.value)}</title></circle>`;
    offset += len;
  });
  out += `<text x="${c}" y="${c - 4}" text-anchor="middle" class="donut-label">${esc(label)}</text><text x="${c}" y="${c + 16}" text-anchor="middle" class="donut-total">${moneyShort(total)}</text>`;
  return out + '</svg>';
}
