// Ledger files: export the transactions as CSV, read a bank's CSV export back in, and save or load a full backup.

export function toCsv(txns, categoryName) {
  const head = 'date,payee,category,amount,note';
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [head, ...txns.map((t) => [t.date, q(t.payee), q(categoryName(t.category)), (t.amount / 100).toFixed(2), q(t.note)].join(','))].join('\n');
}

function splitCsvLine(line) {
  const out = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') quoted = false;
      else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

/** Reads CSV with a header naming date, payee (or description) and amount columns; category is matched by name. */
export function fromCsv(text, categories) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { rows: [], skipped: 0 };
  const head = splitCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const col = (...names) => head.findIndex((h) => names.includes(h));
  const iDate = col('date');
  const iPayee = col('payee', 'description', 'name', 'merchant');
  const iAmt = col('amount');
  const iCat = col('category');
  const byName = Object.fromEntries(categories.map((c) => [c.name.toLowerCase(), c.id]));
  const rows = [];
  let skipped = 0;
  for (const line of lines.slice(1)) {
    const f = splitCsvLine(line);
    const date = (f[iDate] || '').trim();
    const amount = Math.round(Number(String(f[iAmt]).replace(/[^0-9.\-]/g, '')) * 100);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(amount) || iPayee < 0) { skipped++; continue; }
    const named = iCat >= 0 ? (f[iCat] || '').trim().toLowerCase() : '';
    const category = named === 'income' || amount > 0 ? 'income' : byName[named] || 'personal';
    rows.push({ date, payee: f[iPayee].trim(), category, amount });
  }
  return { rows, skipped };
}

export function download(name, text, type = 'text/csv') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
