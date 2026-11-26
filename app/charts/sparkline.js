// A tiny trend line for a table cell: one value per month, no axes.

export function sparkline(values, { width = 90, height = 24 } = {}) {
  const max = Math.max(1, ...values);
  const step = width / Math.max(1, values.length - 1);
  const pts = values.map((v, i) => `${(i * step).toFixed(1)},${(height - 2 - (v / max) * (height - 4)).toFixed(1)}`).join(' ');
  const last = values[values.length - 1];
  const lx = (values.length - 1) * step;
  const ly = height - 2 - (last / max) * (height - 4);
  return `<svg class="spark" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="${lx}" cy="${ly}" r="2.4" fill="currentColor"/></svg>`;
}
