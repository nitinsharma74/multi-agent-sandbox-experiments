const L = require('/home/node/app/logic.js');
console.log('TZ=', process.env.TZ, 'monthOf(2026-12-01)=', L.monthOf('2026-12-01'), 'monthOf(2026-12-10)=', L.monthOf('2026-12-10'));
const all = [
  {id:'a', description:'Holiday gift', amount:50, date:'2026-12-01', category:'Entertainment'},
  {id:'b', description:'Groceries', amount:20, date:'2026-12-10', category:'Food'}];
console.log('listMonths', L.listMonths(all));
console.log('filter 2026-12', L.filterByMonth(all,'2026-12').map(e=>e.description));
console.log('filter 2026-11', L.filterByMonth(all,'2026-11').map(e=>e.description));
// Symptom 2: index into filtered list vs unfiltered storage
const stored = [{id:'bus',description:'Bus',amount:2,date:'2026-03-15',category:'Transport'},
 {id:'rent',description:'Rent',amount:900,date:'2026-02-15',category:'Housing'},
 {id:'coffee',description:'Coffee',amount:3.5,date:'2026-03-10',category:'Food'}];
const feb = L.filterByMonth(stored,'2026-02');
console.log('S2 feb[0]=', feb[0].description, ' stored[data-index 0]=', stored[0].description);
// Symptom 3
console.log('S3 March total', L.calculateTotal(L.filterByMonth(stored,'2026-03')), 'category totals (all)', L.calculateTotalsByCategory(stored).Housing);
