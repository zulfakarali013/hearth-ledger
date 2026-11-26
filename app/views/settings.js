// Settings: the household's name and currency, accounts, a full backup to a file and back, and starting over
// (empty ledger or the demo household again).

import { section } from '../ui/blocks.js';
import { download } from '../data/ledger-files.js';
import { money } from '../lib/money.js';
import { esc } from '../lib/html.js';
import { toast } from '../ui/toast.js';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'IDR', 'INR', 'JPY'];

export function render({ state }) {
  const accounts = state.accounts.map((a) => `<li><span>${esc(a.name)} <small class="muted">${a.kind}</small></span><b>${money(a.balance)}</b></li>`).join('');
  return `<div class="page settings">
  <div class="page-head"><div><h1>Settings</h1><p class="lede">Everything is stored in this browser only. Download a backup to move it to another device.</p></div></div>
  <div class="grid-2">
    ${section('Household', `<div class="form-grid"><label>Name<input data-name value="${esc(state.household.name)}"></label><label>Currency<select data-currency>${CURRENCIES.map((c) => `<option ${c === state.settings.currency ? 'selected' : ''}>${c}</option>`).join('')}</select></label><p class="muted wide">People: ${state.household.members.map(esc).join(', ')}</p><button class="btn primary" data-save-household>Save</button></div>`)}
    ${section('Accounts', `<ul class="accounts">${accounts}</ul>`)}
    ${section('Backup', `<p>A backup holds every transaction, plan, bill, goal and debt as one JSON file.</p><div class="btn-row"><button class="btn" data-backup>Download backup</button><label class="btn file">Restore from file<input type="file" accept=".json,application/json" data-restore hidden></label></div>`)}
    ${section('Start over', `<p>Keep the categories and bills but clear every transaction and goal balance, or load the Reyes demo household again.</p><div class="btn-row"><button class="btn" data-empty>Start with an empty ledger</button><button class="btn ghost" data-reset>Reset to demo</button></div>`)}
  </div>
</div>`;
}

export function bind(root, { store, state }) {
  root.addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('[data-save-household]')) {
      store.setSettings({ householdName: root.querySelector('[data-name]').value.trim() || state.household.name, settings: { currency: root.querySelector('[data-currency]').value } });
      toast('Household saved');
    } else if (t.closest('[data-backup]')) {
      download(`hearth-ledger-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(state, null, 1), 'application/json');
      toast('Backup downloaded');
    } else if (t.closest('[data-empty]')) {
      if (confirm('Clear every transaction and goal balance?')) { store.startEmpty(); toast('Ledger cleared'); }
    } else if (t.closest('[data-reset]')) {
      if (confirm('Replace everything with the demo household?')) { store.resetDemo(); toast('Demo household loaded'); }
    }
  });
  root.querySelector('[data-restore]').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try { store.replaceAll(JSON.parse(await file.text())); toast('Backup restored'); }
    catch (err) { toast(err.message); }
  });
}
