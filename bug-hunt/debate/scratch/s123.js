const { build } = require('/home/node/scratch/dom-stub.js');
const L = '/home/node/app/logic.js', A = '/home/node/app/app.js';
const seed = (a) => {
  a.submit('Bus', 2, '2026-03-15', 'Transport');
  a.submit('Rent', 900, '2026-02-15', 'Housing');
  a.submit('Coffee', 3.5, '2026-03-10', 'Food');
};
// S2
let a = build(L, A); seed(a);
a.pickMonth('2026-02');
console.log('S2 Feb rows:', a.rows());
a.clickEdit('Rent');
console.log('S2 form after Edit on Rent: desc=', a.ids['description-input'].value, 'amount=', a.ids['amount-input'].value);
a.ids['expense-form'].listeners.submit({ preventDefault() {} });
console.log('S2 stored after save w/o changes:', a.store['expense-tracker.expenses'].replace(/"id":"[^"]+",?/g,''));
// S2 control: All months
let c = build(L, A); seed(c);
c.clickEdit('Rent');
console.log('S2 control All months form desc=', c.ids['description-input'].value);
// S3
let d = build(L, A); d.submit('Rent', 900, '2026-02-15', 'Housing'); d.submit('Coffee', 3.5, '2026-03-10', 'Food');
d.pickMonth('2026-03');
console.log('S3 total:', d.ids['total-amount'].textContent, '| category totals:', d.ids['category-totals'].children.map(li => li.children[0].textContent + '=' + li.children[1].textContent).join(' '));
