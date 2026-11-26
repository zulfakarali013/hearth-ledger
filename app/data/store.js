// The household's data and every change to it. Saved to this browser's localStorage after each change; the first
// visit (or "Reset to demo" in Settings) loads the Reyes demo household.

import * as demo from './demo-household.js';
import { buildDemoLedger } from './demo-ledger.js';
import { setCurrency } from '../lib/money.js';

const KEY = 'hearth-ledger-v1';
const listeners = new Set();
let state = load();
setCurrency(state.settings.currency);

function demoState() {
  return {
    version: 1,
    household: { ...demo.household },
    categories: demo.categories.map((c) => ({ ...c })),
    groups: demo.groups.map((g) => ({ ...g })),
    incomes: demo.incomes.map((i) => ({ ...i })),
    bills: demo.bills.map((b) => ({ ...b })),
    accounts: demo.accounts.map((a) => ({ ...a })),
    goals: demo.goals.map((g) => ({ ...g })),
    debts: demo.debts.map((d) => ({ ...d })),
    debtExtra: 15000,
    debtMethod: 'avalanche',
    txns: buildDemoLedger(),
    checklist: {},
    settings: { currency: 'USD' },
  };
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && saved.version === 1 && Array.isArray(saved.txns)) return saved;
  } catch { /* storage blocked or corrupt: fall back to the demo */ }
  return demoState();
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: keep working in memory */ }
  for (const fn of listeners) fn(state);
}

export function getState() {
  return state;
}

export function onChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function nextId() {
  return 't' + (Math.max(0, ...state.txns.map((t) => Number(t.id.slice(1)) || 0)) + 1);
}

export function addTxn(txn) {
  state.txns.push({ id: nextId(), account: 'checking', ...txn });
  state.txns.sort((a, b) => a.date.localeCompare(b.date));
  save();
}

/** Adds many rows (a bank CSV) with one save. */
export function importTxns(rows) {
  let id = Number(nextId().slice(1));
  for (const r of rows) state.txns.push({ id: `t${id++}`, account: 'checking', ...r });
  state.txns.sort((a, b) => a.date.localeCompare(b.date));
  save();
}

export function updateTxn(id, changes) {
  const t = state.txns.find((x) => x.id === id);
  if (t) Object.assign(t, changes);
  save();
}

export function deleteTxn(id) {
  state.txns = state.txns.filter((t) => t.id !== id);
  save();
}

export function setPlan(categoryId, cents) {
  const c = state.categories.find((x) => x.id === categoryId);
  if (c) c.plan = Math.max(0, cents);
  save();
}

export function markBillPaid(bill, date, amount, forMonth = date.slice(0, 7)) {
  addTxn({ date, payee: bill.payee, category: bill.category, amount: -amount, bill: bill.id, forMonth });
}

export function contributeToGoal(goalId, cents, date) {
  const g = state.goals.find((x) => x.id === goalId);
  if (!g) return;
  g.saved += cents;
  addTxn({ date, payee: `Transfer to ${g.name}`, category: g.category, amount: -cents });
}

export function setDebtPlan(extraCents, method) {
  state.debtExtra = Math.max(0, extraCents);
  state.debtMethod = method;
  save();
}

export function toggleChecklist(key) {
  state.checklist[key] = !state.checklist[key];
  save();
}

export function setSettings(changes) {
  Object.assign(state.settings, changes.settings || {});
  if (changes.householdName) state.household.name = changes.householdName;
  setCurrency(state.settings.currency);
  save();
}

export function resetDemo() {
  state = demoState();
  setCurrency(state.settings.currency);
  save();
}

/** Keeps the categories, bills and plan, clears every transaction, goal balance and debt: a fresh start. */
export function startEmpty() {
  state.txns = [];
  state.goals.forEach((g) => (g.saved = 0));
  state.household.name = 'My household';
  save();
}

export function replaceAll(next) {
  if (!next || next.version !== 1 || !Array.isArray(next.txns)) throw new Error('Not a Hearth Ledger backup file');
  state = next;
  setCurrency(state.settings.currency);
  save();
}
