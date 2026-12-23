const path = require('path');
const { build } = require('./harness.js');
const file = process.argv[2];
const dir = __dirname;

// S2 scenario: Bus, Rent, Coffee; filter Feb; Edit Rent; save.
let app = build(file, path.join(dir, 'logic.js'));
app.addExpense('Bus', 2, '2026-03-15', 'Transport');
app.addExpense('Rent', 900, '2026-02-15', 'Housing');
app.addExpense('Coffee', 3.5, '2026-03-10', 'Food');
app.setMonth('2026-02');
console.log('S2 visible list:', app.listed());
app.clickEdit('Rent');
console.log('S2 form after Edit Rent: description =', app.formState().description, 'amount =', app.formState().amount);
app.fire(app.el('expense-form'), 'submit', { preventDefault() {} }); // Save with no changes
console.log('S2 stored after save:', app.saved().map(e => e.description + ' ' + e.amount));

// S4 scenario: add Bus pass as Transport, then edit amount only.
app = build(file, path.join(dir, 'logic.js'));
app.addExpense('Bus pass', 40, '2026-03-05', 'Transport');
console.log('S4 listed after add:', app.listed(), '| row category:', app.el('expense-list').children[0].children[1].textContent_);
app.clickEdit('Bus pass');
console.log('S4 form category after Edit:', app.formState().category);
app.el('amount-input').value = '45';
app.fire(app.el('expense-form'), 'submit', { preventDefault() {} });
console.log('S4 stored after amount-only save:', app.saved().map(e => e.description + ' ' + e.amount + ' ' + e.category));
