// Small shared pieces of page markup: a figure card, a plan-against-actual meter and a status chip.

import { esc } from '../lib/html.js';
import { money, moneyShort } from '../lib/money.js';

export function kpi(label, value, note = '', tone = '') {
  return `<div class="kpi ${tone}"><span class="kpi-label">${esc(label)}</span><b class="kpi-value">${value}</b>${note ? `<span class="kpi-note">${note}</span>` : ''}</div>`;
}

/** Bar showing actual against plan; the marker shows how far through the month we are. */
export function meter(actual, plan, { progress = null, status = 'ok' } = {}) {
  const share = plan ? Math.min(1, actual / plan) : actual > 0 ? 1 : 0;
  const mark = progress !== null && progress < 1 ? `<i class="pace" style="left:${(progress * 100).toFixed(1)}%" title="Today"></i>` : '';
  return `<span class="meter ${status}" role="img" aria-label="${moneyShort(actual)} of ${moneyShort(plan)}"><span style="width:${(share * 100).toFixed(1)}%"></span>${mark}</span>`;
}

const CHIP = { ok: 'On plan', ahead: 'Ahead of pace', over: 'Over plan', paid: 'Paid', overdue: 'Overdue', soon: 'Due soon', upcoming: 'Upcoming' };

export function chip(status, text = CHIP[status]) {
  return `<span class="chip ${status}">${esc(text)}</span>`;
}

export function amountCell(cents) {
  return `<span class="amt ${cents >= 0 ? 'in' : 'out'}">${cents >= 0 ? '+' : '−'}${money(Math.abs(cents))}</span>`;
}

export function section(title, body, { action = '', id = '' } = {}) {
  return `<section class="card" ${id ? `id="${id}"` : ''}><div class="card-head"><h2>${esc(title)}</h2>${action}</div>${body}</section>`;
}
