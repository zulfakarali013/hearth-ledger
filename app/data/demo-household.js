// The demo household: the Reyes family (Daniel, Maya, Leo 9, Sofia 5). Monthly plan, recurring bills,
// accounts, savings goals and debts. Amounts are cents. A person can replace all of it from Settings.

export const household = {
  name: 'Reyes household',
  members: ['Daniel', 'Maya', 'Leo (9)', 'Sofia (5)'],
  currency: 'USD',
};

// group: needs | wants | savings | debt. plan = monthly amount planned, in cents.
export const categories = [
  { id: 'housing', name: 'Rent', group: 'needs', plan: 165000 },
  { id: 'utilities', name: 'Electric, gas & water', group: 'needs', plan: 26000 },
  { id: 'internet', name: 'Internet & phones', group: 'needs', plan: 15500 },
  { id: 'groceries', name: 'Groceries', group: 'needs', plan: 78000 },
  { id: 'transport', name: 'Fuel & transit', group: 'needs', plan: 18000 },
  { id: 'insurance', name: 'Car & renters insurance', group: 'needs', plan: 14600 },
  { id: 'childcare', name: 'Childcare & school', group: 'needs', plan: 62000 },
  { id: 'health', name: 'Medical & pharmacy', group: 'needs', plan: 6000 },
  { id: 'dining', name: 'Eating out & takeaway', group: 'wants', plan: 18000 },
  { id: 'subscriptions', name: 'Streaming & apps', group: 'wants', plan: 4200 },
  { id: 'kids', name: 'Kids activities', group: 'wants', plan: 9500 },
  { id: 'personal', name: 'Clothes & personal', group: 'wants', plan: 8000 },
  { id: 'gifts', name: 'Gifts & giving', group: 'wants', plan: 6000 },
  { id: 'emergency', name: 'Emergency fund', group: 'savings', plan: 30000 },
  { id: 'car-fund', name: 'Car repairs fund', group: 'savings', plan: 6000 },
  { id: 'holiday', name: 'Summer trip fund', group: 'savings', plan: 12000 },
  { id: 'retirement', name: 'Retirement (IRA)', group: 'savings', plan: 20000 },
  { id: 'card', name: 'Credit card payment', group: 'debt', plan: 23500 },
  { id: 'car-loan', name: 'Car loan', group: 'debt', plan: 31200 },
  { id: 'student-loan', name: 'Student loan', group: 'debt', plan: 19000 },
  { id: 'dental', name: 'Dental payment plan', group: 'debt', plan: 9500 },
];

export const groups = [
  { id: 'needs', name: 'Needs', target: 50, note: 'Housing, food, bills, getting to work' },
  { id: 'wants', name: 'Wants', target: 30, note: 'Nice to have, cut first in a tight month' },
  { id: 'savings', name: 'Savings', target: 20, note: 'Pay yourself first, on payday' },
  { id: 'debt', name: 'Debt payments', target: 0, note: 'Counted with savings in 50/30/20' },
];

// Expected income. day = payday in the month.
export const incomes = [
  { id: 'pay-d1', payee: 'Northgate Logistics — Daniel pay', day: 1, amount: 214000 },
  { id: 'pay-d2', payee: 'Northgate Logistics — Daniel pay', day: 15, amount: 214000 },
  { id: 'pay-m', payee: 'Maya — design invoices', day: 20, amount: 154000, varies: [127000, 180000] }, // planned income = plan total
];

// Recurring bills. varies = [low, high] in cents for bills whose amount changes.
export const bills = [
  { id: 'rent', short: 'Rent', payee: 'Maple Court Apartments', category: 'housing', day: 1, amount: 165000, autopay: true },
  { id: 'electric', short: 'Power', payee: 'City Power & Light', category: 'utilities', day: 12, amount: 13200, varies: [10800, 15600] },
  { id: 'gas', short: 'Gas', payee: 'Metro Gas', category: 'utilities', day: 18, amount: 5400, varies: [3800, 7600] },
  { id: 'water', short: 'Water', payee: 'Water & Sewer', category: 'utilities', day: 24, amount: 4800 },
  { id: 'internet', short: 'Internet', payee: 'FiberLink internet', category: 'internet', day: 8, amount: 6500, autopay: true },
  { id: 'phones', short: 'Phones', payee: 'Ring Mobile (2 lines)', category: 'internet', day: 22, amount: 9000, autopay: true },
  { id: 'car-ins', short: 'Car ins.', payee: 'Harbor Auto Insurance', category: 'insurance', day: 5, amount: 12800, autopay: true },
  { id: 'renters', short: 'Renters', payee: 'Harbor renters policy', category: 'insurance', day: 5, amount: 1800, autopay: true },
  { id: 'daycare', short: 'Daycare', payee: 'Little Oaks Daycare (Sofia)', category: 'childcare', day: 3, amount: 52000 },
  { id: 'aftercare', short: 'After-school', payee: 'Eastside after-school (Leo)', category: 'childcare', day: 3, amount: 10000 },
  { id: 'netflix', short: 'Netflix', payee: 'Netflix Standard', category: 'subscriptions', day: 9, amount: 1549, autopay: true },
  { id: 'spotify', short: 'Spotify', payee: 'Spotify Family', category: 'subscriptions', day: 14, amount: 1999, autopay: true },
  { id: 'icloud', short: 'iCloud', payee: 'iCloud 200 GB', category: 'subscriptions', day: 27, amount: 299, autopay: true },
  { id: 'swim', short: 'Swim', payee: 'Y swim lessons (Leo)', category: 'kids', day: 10, amount: 6500 },
  { id: 'card-pay', short: 'Visa', payee: 'Visa card payment', category: 'card', day: 25, amount: 23500 },
  { id: 'car-loan', short: 'Car loan', payee: 'Credit union car loan', category: 'car-loan', day: 16, amount: 31200, autopay: true },
  { id: 'dental', short: 'Dental', payee: 'Bright Smile dental plan', category: 'dental', day: 20, amount: 9500 },
  { id: 'student', short: 'Student loan', payee: 'Student loan servicer', category: 'student-loan', day: 28, amount: 19000, autopay: true },
];

// Savings transfers made on the 16th, after the second paycheck.
export const transfers = [
  { category: 'emergency', payee: 'Transfer to emergency savings', day: 16, amount: 30000 },
  { category: 'car-fund', payee: 'Transfer to car repairs fund', day: 16, amount: 6000 },
  { category: 'holiday', payee: 'Transfer to summer trip fund', day: 16, amount: 12000 },
  { category: 'retirement', payee: 'IRA contribution', day: 2, amount: 20000 },
];

// Everyday spending the ledger generator spreads through each month: [category, payees, trips/month, low $, high $].
export const everyday = [
  ['groceries', ['Aldi', 'Kroger', 'Costco', 'Farmers market'], 9, 38, 142],
  ['transport', ['Shell', 'Speedway', 'Metro transit card'], 4, 32, 58],
  ['dining', ['Pizza Plaza', 'Taco Verde', 'Corner Cafe', 'Panda Wok'], 5, 14, 48],
  ['health', ['CVS Pharmacy', 'Dr. Patel copay'], 1, 25, 70],
  ['personal', ['Target', 'Old Navy', 'Great Clips'], 2, 18, 52],
  ['kids', ['School book fair', 'Party supplies', 'Field trip fee'], 1, 12, 32],
  ['gifts', ['Birthday gift', 'Church giving'], 1, 25, 55],
];

export const accounts = [
  { id: 'checking', name: 'Joint checking', kind: 'cash', balance: 241830 },
  { id: 'emergency', name: 'Emergency savings', kind: 'savings', balance: 485000 },
  { id: 'car-fund', name: 'Car repairs fund', kind: 'savings', balance: 64000 },
  { id: 'holiday', name: 'Summer trip fund', kind: 'savings', balance: 86000 },
];

// Goals. target and saved in cents; due = "YYYY-MM" or null for open-ended.
export const goals = [
  { id: 'emergency', name: 'Emergency fund: 3 months of needs', category: 'emergency', target: 1155300, saved: 485000, due: null }, // 3 × $3,851 needs
  { id: 'car-fund', name: 'Car repairs & tyres', category: 'car-fund', target: 150000, saved: 64000, due: '2027-06' },
  { id: 'holiday', name: 'Summer trip to the lake', category: 'holiday', target: 240000, saved: 86000, due: '2027-07' },
  { id: 'christmas', name: 'December gifts & food', category: 'gifts', target: 60000, saved: 48000, due: '2026-12' },
];

// Debts. apr in percent per year, minimum = required monthly payment.
export const debts = [
  { id: 'card', name: 'Visa credit card', balance: 384000, apr: 22.9, minimum: 8500 },
  { id: 'car-loan', name: 'Car loan (2021 Corolla)', balance: 962000, apr: 6.4, minimum: 31200 },
  { id: 'student-loan', name: 'Student loan (Maya)', balance: 1430000, apr: 5.1, minimum: 19000 },
  { id: 'dental', name: 'Dental plan (Leo braces)', balance: 114000, apr: 0, minimum: 9500 },
];
