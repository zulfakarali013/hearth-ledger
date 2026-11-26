// Escaping for text placed into HTML templates.

const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => map[c]);
}

/** Query parameters of the current hash route, e.g. #/transactions?cat=groceries. */
export function routeParams() {
  const q = location.hash.split('?')[1] || '';
  return new URLSearchParams(q);
}
