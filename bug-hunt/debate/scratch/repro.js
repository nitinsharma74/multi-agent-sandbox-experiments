var L = require('./logic.js');
var exp = [
  L.createExpense('Holiday gift', 50, '2026-12-01', 'Entertainment'),
  L.createExpense('Groceries', 20, '2026-12-10', 'Food')];
console.log('TZ', process.env.TZ, 'monthOf(2026-12-01)=', L.monthOf('2026-12-01'));
console.log('listMonths', L.listMonths(exp));
console.log('filter 2026-12 ->', L.filterByMonth(exp, '2026-12').map(function(e){return e.description;}));
console.log('filter 2026-11 ->', L.filterByMonth(exp, '2026-11').map(function(e){return e.description;}));
var rent = [L.createExpense('Bus',2,'2026-03-15','Transport'), L.createExpense('Rent',900,'2026-02-15','Housing'), L.createExpense('Coffee',3.5,'2026-03-10','Food')];
var feb = L.filterByMonth(rent,'2026-02');
console.log('Feb visible index0 =', feb[0].description, '| all[0] =', rent[0].description);
var mar = L.filterByMonth(rent,'2026-03'); // totals check
console.log('March total', L.calculateTotal(mar), 'Housing (all)', L.calculateTotalsByCategory(rent).Housing, 'Housing (visible)', L.calculateTotalsByCategory(mar).Housing);
// Amount-only edit: app's startEdit never sets category, so form sends the select's value ('Other' from resetForm)
var upd = L.updateExpense([L.createExpense('Bus pass',40,'2026-03-05','Transport')], undefined, {});
var bp = L.createExpense('Bus pass',40,'2026-03-05','Transport');
var out = L.updateExpense([bp], bp.id, {description:'Bus pass', amount:45, date:'2026-03-05', category:'Other'});
console.log('after amount-only edit with form category Other:', out[0].category, out[0].amount);
