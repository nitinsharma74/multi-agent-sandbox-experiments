const L = require('/home/node/app/logic.js');
// S2 + S4 combined trace, following app.js flow with All months -> Feb
const stored = [
  {id:'bus', description:'Bus', amount:2, date:'2026-03-15', category:'Transport'},
  {id:'rent', description:'Rent', amount:900, date:'2026-02-15', category:'Housing'},
  {id:'coffee', description:'Coffee', amount:3.5, date:'2026-03-10', category:'Food'},
];
const visible = L.filterByMonth(stored, '2026-02');       // Feb list: [Rent]
const dataIndex = visible.findIndex(e => e.description === 'Rent'); // 0
const found = stored[dataIndex];                            // app.js:215 -> Bus
// startEdit does not set category-input; resetForm left 'Other'
const formCategory = 'Other';
const saved = L.updateExpense(stored, found.id, {description:'Bus', amount:2, date:'2026-03-15', category: formCategory});
console.log('S2: edited record =', found.description);
console.log('S2+S4: saved Bus record =', JSON.stringify(saved.find(e=>e.id==='bus')));
console.log('S2: Rent after save =', JSON.stringify(saved.find(e=>e.id==='rent')));
// Fixed-by-id lookup for comparison
const byId = stored.find(e => e.id === 'rent');
console.log('fixed lookup by id ->', byId.description);
