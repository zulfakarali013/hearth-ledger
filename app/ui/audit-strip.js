// The self-check strip under the header: a green tick for each check that passes, an amber mark for one that does not.

import { esc } from '../lib/html.js';

export function renderAudit(el, checks) {
  const ok = checks.filter((c) => c.ok).length;
  el.innerHTML =
    `<span class="audit-title">Self-checks ${ok}/${checks.length}</span>` +
    checks.map((c) => `<span class="audit-item ${c.ok ? 'ok' : 'warn'}"><i aria-hidden="true">${c.ok ? '✓' : '!'}</i>${esc(c.label)}</span>`).join('');
}
