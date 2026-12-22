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

console.log('Summary: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed > 0 ? 1 : 0);
