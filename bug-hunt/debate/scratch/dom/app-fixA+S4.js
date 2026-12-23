// app.js - expense tracker behaviour (browser only, classic script).
// Uses the ExpenseLogic global defined in logic.js.

var STORAGE_KEY = 'expense-tracker.expenses';

// Month ('YYYY-MM') shown in the list; '' means all months.
var currentMonth = '';
// Id of the expense being edited, or null when adding a new one.
var editingId = null;

// Read saved expenses. Returns [] if nothing is stored, JSON is invalid,
// or the stored value is not an array.
function loadExpenses() {
  var raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    return [];
  }
  try {
    var parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

// Write the expense array to localStorage as JSON.
function saveExpenses(expenses) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

// Rebuild the expense list from the given (already filtered) expenses.
function renderList(expenses) {
  var list = document.getElementById('expense-list');
  list.textContent = '';

  expenses.forEach(function (expense, index) {
    var item = document.createElement('li');
    item.className = 'expense-item';
    item.setAttribute('data-id', expense.id);

    var description = document.createElement('span');
    description.className = 'expense-description';
    description.textContent = expense.description;

    var meta = document.createElement('span');
    meta.className = 'expense-meta';
    meta.textContent = expense.date + ' · ' + expense.category;

    var amount = document.createElement('span');
    amount.className = 'expense-amount';
    amount.textContent = ExpenseLogic.formatAmount(expense.amount);

    var editButton = document.createElement('button');
    editButton.className = 'edit-button';
    editButton.setAttribute('data-id', expense.id);
    editButton.setAttribute('data-index', index);
    editButton.textContent = 'Edit';

    var deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.setAttribute('data-id', expense.id);
    deleteButton.textContent = 'Delete';

    item.appendChild(description);
    item.appendChild(meta);
    item.appendChild(amount);
    item.appendChild(editButton);
    item.appendChild(deleteButton);
    list.appendChild(item);
  });
}

// Rebuild the per-category totals list.
function renderCategoryTotals(totals) {
  var list = document.getElementById('category-totals');
  list.textContent = '';

  ExpenseLogic.CATEGORIES.forEach(function (category) {
    var item = document.createElement('li');
    item.className = 'category-total';

    var name = document.createElement('span');
    name.className = 'category-name';
    name.textContent = category;

    var amount = document.createElement('span');
    amount.className = 'category-amount';
    amount.textContent = ExpenseLogic.formatAmount(totals[category]);

    item.appendChild(name);
    item.appendChild(amount);
    list.appendChild(item);
  });
}

// Rebuild the month dropdown from the months that have expenses.
function renderMonthFilter(expenses) {
  var select = document.getElementById('month-filter');
  var months = ExpenseLogic.listMonths(expenses);
  if (currentMonth !== '' && months.indexOf(currentMonth) === -1) {
    currentMonth = '';
  }

  select.textContent = '';
  var all = document.createElement('option');
  all.value = '';
  all.textContent = 'All months';
  select.appendChild(all);

  months.forEach(function (month) {
    var option = document.createElement('option');
    option.value = month;
    option.textContent = month;
    select.appendChild(option);
  });
  select.value = currentMonth;
}

// Redraw everything from storage: month filter, list, category totals, total.
function refresh() {
  var all = loadExpenses();
  renderMonthFilter(all);

  var visible = ExpenseLogic.filterByMonth(all, currentMonth);
  renderList(visible);
  renderCategoryTotals(ExpenseLogic.calculateTotalsByCategory(all));
  document.getElementById('total-amount').textContent =
    ExpenseLogic.formatAmount(ExpenseLogic.calculateTotal(visible));
  document.getElementById('empty-message').hidden = visible.length > 0;
}

// Put the form back into "add" mode with empty fields.
function resetForm() {
  editingId = null;
  document.getElementById('description-input').value = '';
  document.getElementById('amount-input').value = '';
  document.getElementById('date-input').value = ExpenseLogic.todayISO();
  document.getElementById('category-input').value = 'Other';
  document.getElementById('error-message').textContent = '';
  document.getElementById('add-button').textContent = 'Add expense';
  document.getElementById('cancel-button').hidden = true;
}

// Fill the form with an existing expense and switch to "edit" mode.
function startEdit(expense) {
  editingId = expense.id;
  document.getElementById('description-input').value = expense.description;
  document.getElementById('category-input').value = expense.category;
  document.getElementById('amount-input').value = expense.amount;
  document.getElementById('date-input').value = expense.date;
  document.getElementById('error-message').textContent = '';
  document.getElementById('add-button').textContent = 'Save changes';
  document.getElementById('cancel-button').hidden = false;
  document.getElementById('description-input').focus();
}

// Validate the form, then add a new expense or save the one being edited.
function handleSubmit(event) {
  event.preventDefault();

  var descriptionInput = document.getElementById('description-input');
  var amountInput = document.getElementById('amount-input');
  var dateInput = document.getElementById('date-input');
  var categoryInput = document.getElementById('category-input');
  var errorMessage = document.getElementById('error-message');

  var description = descriptionInput.value;
  var amount = Number(amountInput.value);
  var date = dateInput.value;
  var category = categoryInput.value;

  var check = ExpenseLogic.validateExpense(description, amount);
  if (!check.valid) {
    errorMessage.textContent = check.message;
    return;
  }
  check = ExpenseLogic.validateDate(date);
  if (!check.valid) {
    errorMessage.textContent = check.message;
    return;
  }
  check = ExpenseLogic.validateCategory(category);
  if (!check.valid) {
    errorMessage.textContent = check.message;
    return;
  }

  var expenses = loadExpenses();
  if (editingId !== null) {
    expenses = ExpenseLogic.updateExpense(expenses, editingId, {
      description: description,
      amount: amount,
      date: date,
      category: category
    });
  } else {
    var expense = ExpenseLogic.createExpense(description, amount, date, category);
    expenses = ExpenseLogic.addExpense(expenses, expense);
  }
  saveExpenses(expenses);

  resetForm();
  refresh();
  descriptionInput.focus();
}

// Handle Edit and Delete clicks inside the expense list.
function handleListClick(event) {
  var target = event.target;
  if (!target.classList) {
    return;
  }
  var id = target.getAttribute('data-id');

  if (target.classList.contains('edit-button')) {
    var found = loadExpenses().filter(function (e) { return e.id === id; })[0];
    if (found) {
      startEdit(found);
    }
    return;
  }

  if (target.classList.contains('delete-button')) {
    var expenses = ExpenseLogic.deleteExpense(loadExpenses(), id);
    saveExpenses(expenses);
    if (editingId === id) {
      resetForm();
    }
    refresh();
  }
}

// Load saved data, render it, and attach the event listeners.
function init() {
  var categoryInput = document.getElementById('category-input');
  ExpenseLogic.CATEGORIES.forEach(function (category) {
    var option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    categoryInput.appendChild(option);
  });

  resetForm();
  refresh();

  document.getElementById('expense-form').addEventListener('submit', handleSubmit);
  document.getElementById('expense-list').addEventListener('click', handleListClick);
  document.getElementById('cancel-button').addEventListener('click', function () {
    resetForm();
  });
  document.getElementById('month-filter').addEventListener('change', function (event) {
    currentMonth = event.target.value;
    refresh();
  });
}

document.addEventListener('DOMContentLoaded', init);
