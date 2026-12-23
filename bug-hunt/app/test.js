const assert = require('assert');
const ExpenseLogic = require('./logic.js');

let passed = 0;
let failed = 0;

function run(name, fn) {
  try {
    fn();
    passed++;
    console.log('PASS ' + name);
  } catch (err) {
    failed++;
    console.log('FAIL ' + name + ': ' + (err && err.message ? err.message : err));
  }
}

// validateExpense
run('validateExpense accepts valid input', () => {
  const r = ExpenseLogic.validateExpense('Coffee', 3.5);
  assert.strictEqual(r.valid, true);
  assert.strictEqual(r.message, '');
});
run('validateExpense rejects empty description', () => {
  const r = ExpenseLogic.validateExpense('', 5);
  assert.strictEqual(r.valid, false);
  assert.strictEqual(r.message, 'Please enter a description.');
});
run('validateExpense rejects whitespace-only description', () => {
  const r = ExpenseLogic.validateExpense('   \t ', 5);
  assert.strictEqual(r.valid, false);
  assert.strictEqual(r.message, 'Please enter a description.');
});
run('validateExpense rejects zero amount', () => {
  const r = ExpenseLogic.validateExpense('Lunch', 0);
  assert.strictEqual(r.valid, false);
  assert.strictEqual(r.message, 'Please enter an amount greater than 0.');
});
run('validateExpense rejects negative amount', () => {
  const r = ExpenseLogic.validateExpense('Lunch', -4);
  assert.strictEqual(r.valid, false);
  assert.strictEqual(r.message, 'Please enter an amount greater than 0.');
});
run('validateExpense rejects NaN amount', () => {
  const r = ExpenseLogic.validateExpense('Lunch', NaN);
  assert.strictEqual(r.valid, false);
  assert.strictEqual(r.message, 'Please enter an amount greater than 0.');
});
run('validateExpense rejects Infinity amount', () => {
  const r = ExpenseLogic.validateExpense('Lunch', Infinity);
  assert.strictEqual(r.valid, false);
  assert.strictEqual(r.message, 'Please enter an amount greater than 0.');
});
run('validateExpense returns description message when both are wrong', () => {
  const r = ExpenseLogic.validateExpense('  ', 0);
  assert.strictEqual(r.valid, false);
  assert.strictEqual(r.message, 'Please enter a description.');
});

// generateId
run('generateId returns a non-empty string', () => {
  const id = ExpenseLogic.generateId();
  assert.strictEqual(typeof id, 'string');
  assert.ok(id.length > 0);
});
run('generateId returns unique values', () => {
  const ids = new Set();
  for (let i = 0; i < 1000; i++) ids.add(ExpenseLogic.generateId());
  assert.strictEqual(ids.size, 1000);
});

// createExpense
run('createExpense trims description and rounds amount', () => {
  const e = ExpenseLogic.createExpense('  Books  ', 12.345);
  assert.strictEqual(e.description, 'Books');
  assert.strictEqual(e.amount, 12.35);
  assert.strictEqual(typeof e.id, 'string');
  assert.ok(e.id.length > 0);
});
run('createExpense gives each expense a different id', () => {
  const a = ExpenseLogic.createExpense('A', 1);
  const b = ExpenseLogic.createExpense('B', 1);
  assert.notStrictEqual(a.id, b.id);
});

// addExpense
run('addExpense appends without mutating input', () => {
  const list = [{ id: '1', description: 'x', amount: 1 }];
  const copy = JSON.parse(JSON.stringify(list));
  const item = { id: '2', description: 'y', amount: 2 };
  const result = ExpenseLogic.addExpense(list, item);
  assert.notStrictEqual(result, list);
  assert.strictEqual(result.length, 2);
  assert.strictEqual(result[1], item);
  assert.deepStrictEqual(list, copy);
});

// deleteExpense
run('deleteExpense removes matching id without mutating input', () => {
  const list = [
    { id: 'a', description: 'x', amount: 1 },
    { id: 'b', description: 'y', amount: 2 }
  ];
  const copy = JSON.parse(JSON.stringify(list));
  const result = ExpenseLogic.deleteExpense(list, 'a');
  assert.notStrictEqual(result, list);
  assert.strictEqual(result.length, 1);
  assert.strictEqual(result[0].id, 'b');
  assert.deepStrictEqual(list, copy);
});
run('deleteExpense with missing id returns an unchanged copy', () => {
  const list = [{ id: 'a', description: 'x', amount: 1 }];
  const result = ExpenseLogic.deleteExpense(list, 'zzz');
  assert.notStrictEqual(result, list);
  assert.deepStrictEqual(result, list);
});

// calculateTotal
run('calculateTotal of empty array is 0', () => {
  assert.strictEqual(ExpenseLogic.calculateTotal([]), 0);
});
run('calculateTotal sums amounts', () => {
  const list = [{ amount: 10 }, { amount: 2.5 }, { amount: 7.25 }];
  assert.strictEqual(ExpenseLogic.calculateTotal(list), 19.75);
});
run('calculateTotal handles 0.1 + 0.2 rounding to 0.3', () => {
  const list = [{ amount: 0.1 }, { amount: 0.2 }];
  assert.strictEqual(ExpenseLogic.calculateTotal(list), 0.3);
});

// formatAmount
run('formatAmount(0) is "$0.00"', () => {
  assert.strictEqual(ExpenseLogic.formatAmount(0), '$0.00');
});
run('formatAmount(12.5) is "$12.50"', () => {
  assert.strictEqual(ExpenseLogic.formatAmount(12.5), '$12.50');
});
run('formatAmount(1234.567) is "$1234.57"', () => {
  assert.strictEqual(ExpenseLogic.formatAmount(1234.567), '$1234.57');
});

// validateDate
run('validateDate accepts a real calendar date', () => {
  assert.strictEqual(ExpenseLogic.validateDate('2026-03-15').valid, true);
  assert.strictEqual(ExpenseLogic.validateDate('2024-02-29').valid, true);
});
run('validateDate rejects malformed or impossible dates', () => {
  ['', '2026-3-5', '03/15/2026', '2026-02-30', '2026-13-01', null].forEach((value) => {
    const r = ExpenseLogic.validateDate(value);
    assert.strictEqual(r.valid, false, 'expected ' + value + ' to be rejected');
    assert.strictEqual(r.message, 'Please enter a valid date.');
  });
});

// validateCategory
run('validateCategory accepts known categories only', () => {
  assert.strictEqual(ExpenseLogic.validateCategory('Transport').valid, true);
  const r = ExpenseLogic.validateCategory('Gifts');
  assert.strictEqual(r.valid, false);
  assert.strictEqual(r.message, 'Please choose a category.');
});

// todayISO
run('todayISO returns a valid YYYY-MM-DD string', () => {
  const today = ExpenseLogic.todayISO();
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(today));
  assert.strictEqual(ExpenseLogic.validateDate(today).valid, true);
});

// monthOf
run('monthOf returns YYYY-MM for a date', () => {
  assert.strictEqual(ExpenseLogic.monthOf('2026-03-15'), '2026-03');
  assert.strictEqual(ExpenseLogic.monthOf('2025-12-31'), '2025-12');
});

// createExpense with date and category
run('createExpense stores given date and category', () => {
  const e = ExpenseLogic.createExpense('Bus pass', 40, '2026-05-02', 'Transport');
  assert.strictEqual(e.date, '2026-05-02');
  assert.strictEqual(e.category, 'Transport');
  assert.strictEqual(e.amount, 40);
});
run('createExpense defaults to today and Other', () => {
  const e = ExpenseLogic.createExpense('Misc', 2);
  assert.strictEqual(e.date, ExpenseLogic.todayISO());
  assert.strictEqual(e.category, 'Other');
});

// updateExpense
run('updateExpense changes only the target expense and keeps its id', () => {
  const list = [
    { id: 'a', description: 'Tea', amount: 3, date: '2026-01-02', category: 'Food' },
    { id: 'b', description: 'Taxi', amount: 12, date: '2026-01-03', category: 'Transport' }
  ];
  const copy = JSON.parse(JSON.stringify(list));
  const result = ExpenseLogic.updateExpense(list, 'a', {
    description: '  Green tea ',
    amount: 3.456,
    date: '2026-02-10',
    category: 'Entertainment'
  });
  assert.notStrictEqual(result, list);
  assert.deepStrictEqual(list, copy);
  assert.deepStrictEqual(result[0], {
    id: 'a', description: 'Green tea', amount: 3.46, date: '2026-02-10', category: 'Entertainment'
  });
  assert.strictEqual(result[1], list[1]);
});
run('updateExpense keeps fields that are not in changes', () => {
  const list = [{ id: 'a', description: 'Tea', amount: 3, date: '2026-01-02', category: 'Food' }];
  const result = ExpenseLogic.updateExpense(list, 'a', { amount: 4 });
  assert.deepStrictEqual(result[0], { id: 'a', description: 'Tea', amount: 4, date: '2026-01-02', category: 'Food' });
});

// filterByMonth
const SAMPLE = [
  { id: '1', description: 'A', amount: 1, date: '2026-01-10', category: 'Food' },
  { id: '2', description: 'B', amount: 2, date: '2026-02-11', category: 'Food' },
  { id: '3', description: 'C', amount: 3, date: '2026-02-20', category: 'Housing' },
  { id: '4', description: 'D', amount: 4, date: '2025-02-05', category: 'Other' }
];
run('filterByMonth with empty month returns all expenses', () => {
  const r = ExpenseLogic.filterByMonth(SAMPLE, '');
  assert.deepStrictEqual(r, SAMPLE);
  assert.notStrictEqual(r, SAMPLE);
});
run('filterByMonth keeps only the chosen month, across years', () => {
  assert.deepStrictEqual(ExpenseLogic.filterByMonth(SAMPLE, '2026-02').map((e) => e.id), ['2', '3']);
  assert.deepStrictEqual(ExpenseLogic.filterByMonth(SAMPLE, '2025-02').map((e) => e.id), ['4']);
  assert.deepStrictEqual(ExpenseLogic.filterByMonth(SAMPLE, '2026-03'), []);
});

// listMonths
run('listMonths returns distinct months, newest first', () => {
  assert.deepStrictEqual(ExpenseLogic.listMonths(SAMPLE), ['2026-02', '2026-01', '2025-02']);
  assert.deepStrictEqual(ExpenseLogic.listMonths([]), []);
});

// calculateTotalsByCategory
run('calculateTotalsByCategory sums each category and includes zeros', () => {
  const totals = ExpenseLogic.calculateTotalsByCategory(SAMPLE);
  assert.deepStrictEqual(totals, { Food: 3, Transport: 0, Housing: 3, Entertainment: 0, Other: 4 });
});
run('calculateTotalsByCategory of empty list is all zeros', () => {
  const totals = ExpenseLogic.calculateTotalsByCategory([]);
  assert.deepStrictEqual(Object.values(totals), [0, 0, 0, 0, 0]);
});
run('calculateTotalsByCategory rounds sums to cents', () => {
  const list = [
    { amount: 0.1, category: 'Food' },
    { amount: 0.2, category: 'Food' }
  ];
  assert.strictEqual(ExpenseLogic.calculateTotalsByCategory(list).Food, 0.3);
});

console.log('Summary: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed > 0 ? 1 : 0);
