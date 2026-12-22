var ExpenseLogic = {
  validateExpense: function (description, amount) {
    var desc = typeof description === 'string' ? description.trim() : '';
    if (desc === '') {
      return { valid: false, message: 'Please enter a description.' };
    }
    if (typeof amount !== 'number' || !isFinite(amount) || amount <= 0) {
      return { valid: false, message: 'Please enter an amount greater than 0.' };
    }
    return { valid: true, message: '' };
  },

  generateId: function () {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  },

  createExpense: function (description, amount) {
    return {
      id: this.generateId(),
      description: String(description).trim(),
      amount: Math.round(Number(amount) * 100) / 100
    };
  },

  addExpense: function (expenses, expense) {
    return expenses.slice().concat([expense]);
  },

  deleteExpense: function (expenses, id) {
    return expenses.filter(function (item) {
      return item.id !== id;
    });
  },

  calculateTotal: function (expenses) {
    var sum = 0;
    for (var i = 0; i < expenses.length; i++) {
      sum += expenses[i].amount;
    }
    return Math.round(sum * 100) / 100;
  },

  formatAmount: function (number) {
    return '$' + (Math.round(Number(number) * 100) / 100).toFixed(2);
  }
};

if (typeof module !== 'undefined' && module.exports) { module.exports = ExpenseLogic; }
