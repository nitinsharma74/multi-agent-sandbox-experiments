// app.js - expense tracker behaviour (browser only, classic script).
// Uses the ExpenseLogic global defined in logic.js.

var STORAGE_KEY = 'expense-tracker.expenses';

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

// Rebuild the list, empty message and total from the given expenses.
function render(expenses) {
  var list = document.getElementById('expense-list');
  list.textContent = '';

  expenses.forEach(function (expense) {
    var item = document.createElement('li');
    item.className = 'expense-item';
    item.setAttribute('data-id', expense.id);

    var description = document.createElement('span');
    description.className = 'expense-description';
    description.textContent = expense.description;

    var amount = document.createElement('span');
    amount.className = 'expense-amount';
    amount.textContent = ExpenseLogic.formatAmount(expense.amount);

    var deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.setAttribute('data-id', expense.id);
    deleteButton.textContent = 'Delete';

    item.appendChild(description);
    item.appendChild(amount);
    item.appendChild(deleteButton);
    list.appendChild(item);
  });

  document.getElementById('empty-message').hidden = expenses.length > 0;
  document.getElementById('total-amount').textContent =
    ExpenseLogic.formatAmount(ExpenseLogic.calculateTotal(expenses));
}

// Validate the form, add the new expense, then save and re-render.
function handleSubmit(event) {
  event.preventDefault();

  var descriptionInput = document.getElementById('description-input');
  var amountInput = document.getElementById('amount-input');
  var errorMessage = document.getElementById('error-message');

  var description = descriptionInput.value;
  var amount = Number(amountInput.value);

  var check = ExpenseLogic.validateExpense(description, amount);
  if (!check.valid) {
    errorMessage.textContent = check.message;
    return;
  }

  var expense = ExpenseLogic.createExpense(description, amount);
  var expenses = ExpenseLogic.addExpense(loadExpenses(), expense);
  saveExpenses(expenses);
  render(expenses);

  descriptionInput.value = '';
  amountInput.value = '';
  errorMessage.textContent = '';
  descriptionInput.focus();
}

// Delete the expense whose Delete button was clicked.
function handleListClick(event) {
  var target = event.target;
  if (!target.classList || !target.classList.contains('delete-button')) {
    return;
  }

  var id = target.getAttribute('data-id');
  var expenses = ExpenseLogic.deleteExpense(loadExpenses(), id);
  saveExpenses(expenses);
  render(expenses);
}

// Load saved data, render it, and attach the event listeners.
function init() {
  render(loadExpenses());
  document.getElementById('expense-form').addEventListener('submit', handleSubmit);
  document.getElementById('expense-list').addEventListener('click', handleListClick);
}

document.addEventListener('DOMContentLoaded', init);
