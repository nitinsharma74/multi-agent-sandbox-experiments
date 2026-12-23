const { build } = require('/home/node/scratch/dom-stub.js');
const L = '/home/node/app/logic.js', A = '/home/node/app/app.js';
// Report S4 steps: add Bus pass (Transport), then edit only amount to 45, keep category
let a = build(L, A);
a.submit('Bus pass', 40, '2026-03-05', 'Transport');
console.log('after add:', a.rows());
a.clickEdit('Bus pass');
console.log('form category after Edit:', a.ids['category-input'].value, '| form amount:', a.ids['amount-input'].value);
a.ids['amount-input'].value = '45';
a.ids['expense-form'].listeners.submit({ preventDefault() {} });
console.log('after save:', a.rows());
console.log('stored:', a.store['expense-tracker.expenses']);
// Control: a fresh page load (form reset to Other) then edit -> same result?
const b = build(L, A);
b.submit('Bus pass', 40, '2026-03-05', 'Transport');
b.clickEdit('Bus pass');
console.log('CONTROL edit-without-changing-anything keeps category?', b.ids['category-input'].value);
