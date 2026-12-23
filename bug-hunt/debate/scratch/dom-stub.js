// Minimal DOM + localStorage stub to run the real app.js and logic.js unchanged.
const fs = require('fs'), vm = require('vm');
function makeEl(tag, id) {
  const el = { tagName: tag, id, value: '', hidden: false, _text: '', children: [], attrs: {}, className: '',
    listeners: {}, focused: false,
    classList: { contains(c) { return el.className.split(' ').indexOf(c) !== -1; } },
    get textContent() { return el._text; },
    set textContent(v) { el._text = String(v); if (v === '') el.children = []; },
    appendChild(c) { el.children.push(c); return c; },
    setAttribute(k, v) { el.attrs[k] = String(v); }, getAttribute(k) { return el.attrs[k] === undefined ? null : el.attrs[k]; },
    addEventListener(t, f) { el.listeners[t] = f; }, focus() { el.focused = true; },
    get options() { return el.children; } };
  return el;
}
function build(logicPath, appPath) {
  const store = {};
  const ids = {};
  ['expense-form','expense-list','category-totals','month-filter','total-amount','empty-message',
   'description-input','amount-input','date-input','category-input','error-message','add-button','cancel-button']
    .forEach(id => ids[id] = makeEl('x', id));
  const docListeners = {};
  const document = {
    getElementById: id => ids[id] || (ids[id] = makeEl('x', id)),
    createElement: tag => makeEl(tag),
    addEventListener: (t, f) => { docListeners[t] = f; }
  };
  const localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
  const ctx = { document, localStorage, console, Date, Math, JSON, Object, Array, Number, String, isFinite, parseInt, module: undefined };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(logicPath, 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(appPath, 'utf8'), ctx);
  docListeners.DOMContentLoaded();
  // helpers mimicking user actions
  const submit = (desc, amount, date, cat) => {
    ids['description-input'].value = desc; ids['amount-input'].value = String(amount);
    ids['date-input'].value = date; ids['category-input'].value = cat;
    ids['expense-form'].listeners.submit({ preventDefault() {} });
  };
  const findButton = (cls, desc) => {
    for (const li of ids['expense-list'].children) {
      if (li.children[0].textContent === desc) return li.children.find(c => c.className === cls);
    }
    throw new Error('no row ' + desc);
  };
  const clickEdit = desc => ids['expense-list'].listeners.click({ target: findButton('edit-button', desc) });
  const clickDelete = desc => ids['expense-list'].listeners.click({ target: findButton('delete-button', desc) });
  const pickMonth = m => { ids['month-filter'].value = m; ids['month-filter'].listeners.change({ target: ids['month-filter'] }); };
  const rows = () => ids['expense-list'].children.map(li => li.children[0].textContent + ' | ' + li.children[1].textContent + ' | ' + li.children[2].textContent);
  return { ids, store, submit, clickEdit, clickDelete, pickMonth, rows, ctx };
}
module.exports = { build };
