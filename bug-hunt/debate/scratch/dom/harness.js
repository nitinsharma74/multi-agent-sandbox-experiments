// Minimal DOM stub: enough to drive app.js's init, form submit, list click and filter change.
const fs = require('fs'), vm = require('vm'), path = require('path');
function El(tag, id) {
  this.tagName = tag; this.id = id || ''; this.value = ''; this.textContent_ = ''; this.hidden = false;
  this.className = ''; this.attrs = {}; this.children = []; this.listeners = {}; this.parent = null;
}
El.prototype.setAttribute = function (k, v) { this.attrs[k] = String(v); };
El.prototype.getAttribute = function (k) { return k in this.attrs ? this.attrs[k] : null; };
El.prototype.appendChild = function (c) { c.parent = this; this.children.push(c); return c; };
El.prototype.addEventListener = function (t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); };
El.prototype.focus = function () {};
Object.defineProperty(El.prototype, 'classList', { get: function () { var self = this; return { contains: function (c) { return self.className.split(' ').indexOf(c) !== -1; } }; } });
Object.defineProperty(El.prototype, 'textContent', {
  get: function () { return this.textContent_; },
  set: function (v) { this.textContent_ = String(v); this.children = []; }
});
function build(appFile, logicFile) {
  const store = {};
  const byId = {};
  const doc = {
    listeners: {},
    addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); },
    createElement(tag) { return new El(tag); },
    getElementById(id) { return byId[id] || (byId[id] = new El('div', id)); }
  };
  const ctx = {
    document: doc, module: undefined,
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    Date, Math, JSON, Array, Object, Number, String, isFinite, console
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(logicFile, 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(appFile, 'utf8'), ctx);
  // Pre-populate the category select so init can append options.
  byId['category-input'] = new El('select', 'category-input');
  byId['category-input'] = byId['category-input'];
  doc.getElementById('category-input');
  doc.listeners.DOMContentLoaded.forEach(f => f());
  const app = {
    el: id => doc.getElementById(id),
    fire(el, type, ev) { (el.listeners[type] || []).forEach(f => f(ev || { target: el, preventDefault() {} })); },
    addExpense(desc, amount, date, category) {
      this.el('description-input').value = desc; this.el('amount-input').value = String(amount);
      this.el('date-input').value = date; this.el('category-input').value = category;
      this.fire(this.el('expense-form'), 'submit', { preventDefault() {} });
    },
    setMonth(m) { this.el('month-filter').value = m; this.fire(this.el('month-filter'), 'change'); },
    // Find the Edit button for a description in the rendered list.
    editButtonFor(desc) {
      const li = this.el('expense-list').children.find(c => c.children[0] && c.children[0].textContent_ === desc);
      return li && li.children[3];
    },
    clickEdit(desc) { const b = this.editButtonFor(desc); if (!b) throw new Error('no edit button for ' + desc); this.fire(this.el('expense-list'), 'click', { target: b }); },
    clickDelete(desc) { },
    listed() { return this.el('expense-list').children.map(c => c.children[0].textContent_); },
    formState() { return { description: this.el('description-input').value, amount: this.el('amount-input').value, category: this.el('category-input').value }; },
    saved() { return JSON.parse(ctx.localStorage.getItem('expense-tracker.expenses') || '[]'); }
  };
  return app;
}
module.exports = { build };
