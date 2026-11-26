// Money formatting and arithmetic. Every amount in the ledger is whole cents (an integer), so totals never drift.

let currency = 'USD';
let formatter = makeFormatter('USD');

function makeFormatter(code) {
  const digits = code === 'IDR' || code === 'JPY' ? 0 : 2;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: code, minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function setCurrency(code) {
  currency = code;
  formatter = makeFormatter(code);
}

export function currencyCode() {
  return currency;
}

/** Cents to "$1,234.56". */
export function money(cents) {
  return formatter.format(cents / 100);
}

/** Cents to "$1,235" (no decimals), for tight cells and chart labels. */
export function moneyShort(cents) {
  const f = new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 });
  return f.format(Math.round(cents / 100));
}

/** Signed amount with an explicit plus for income. */
export function moneySigned(cents) {
  return (cents > 0 ? '+' : cents < 0 ? '−' : '') + money(Math.abs(cents));
}

/** "12.50" or "12" typed by a person, to cents. Returns NaN when it is not a number. */
export function toCents(text) {
  const clean = String(text).replace(/[^0-9.\-]/g, '');
  if (clean === '' || clean === '-' || clean === '.') return NaN;
  return Math.round(Number(clean) * 100);
}

export function sum(list, pick = (x) => x) {
  let total = 0;
  for (const item of list) total += pick(item);
  return total;
}

export function pct(part, whole) {
  return whole === 0 ? 0 : Math.round((part / whole) * 1000) / 10;
}
