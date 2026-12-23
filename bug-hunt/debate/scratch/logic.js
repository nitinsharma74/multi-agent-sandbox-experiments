var ExpenseLogic = {
  CATEGORIES: ['Food', 'Transport', 'Housing', 'Entertainment', 'Other'],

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

  validateDate: function (date) {
    var valid = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date);
    if (valid) {
      var parts = date.split('-').map(Number);
      var d = new Date(parts[0], parts[1] - 1, parts[2]);
      valid = d.getFullYear() === parts[0] && d.getMonth() === parts[1] - 1 && d.getDate() === parts[2];
    }
    return valid ? { valid: true, message: '' } : { valid: false, message: 'Please enter a valid date.' };
  },

  validateCategory: function (category) {
    var valid = this.CATEGORIES.indexOf(category) !== -1;
    return valid ? { valid: true, message: '' } : { valid: false, message: 'Please choose a category.' };
  },

  todayISO: function () {
    var now = new Date();
    var month = String(now.getMonth() + 1);
    var day = String(now.getDate());
    return now.getFullYear() + '-' + (month.length < 2 ? '0' + month : month) + '-' + (day.length < 2 ? '0' + day : day);
  },

  // Returns 'YYYY-MM' for a 'YYYY-MM-DD' date string.
  monthOf: function (date) {
    var d = new Date(date);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  },

  generateId: function () {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  },

  createExpense: function (description, amount, date, category) {
    return {
      id: this.generateId(),
      description: String(description).trim(),
      amount: Math.round(Number(amount) * 100) / 100,
      date: date || this.todayISO(),
      category: category || 'Other'
    };
  },

  addExpense: function (expenses, expense) {
    return expenses.slice().concat([expense]);
  },

  updateExpense: function (expenses, id, changes) {
    return expenses.map(function (item) {
      if (item.id !== id) {
        return item;
      }
      var updated = Object.assign({}, item);
      if (changes.description !== undefined) {
        updated.description = String(changes.description).trim();
      }
      if (changes.amount !== undefined) {
        updated.amount = Math.round(Number(changes.amount) * 100) / 100;
      }
      if (changes.date !== undefined) {
        updated.date = changes.date;
      }
      if (changes.category !== undefined) {
        updated.category = changes.category;
      }
      return updated;
    });
  },

  deleteExpense: function (expenses, id) {
    return expenses.filter(function (item) {
      return item.id !== id;
    });
  },

  // Expenses whose date falls in the given 'YYYY-MM' month. An empty month means all.
  filterByMonth: function (expenses, month) {
    if (!month) {
      return expenses.slice();
    }
    return expenses.filter(function (item) {
      return ExpenseLogic.monthOf(item.date) === month;
    });
  },

  // Distinct 'YYYY-MM' months present in the expenses, newest first.
  listMonths: function (expenses) {
    var seen = {};
    expenses.forEach(function (item) {
      seen[ExpenseLogic.monthOf(item.date)] = true;
    });
    return Object.keys(seen).sort().reverse();
  },

  // Map of every category to its rounded total (0 when a category has no expenses).
  calculateTotalsByCategory: function (expenses) {
    var totals = {};
    this.CATEGORIES.forEach(function (category) {
      totals[category] = 0;
    });
    expenses.forEach(function (item) {
      var category = totals.hasOwnProperty(item.category) ? item.category : 'Other';
      totals[category] += item.amount;
    });
    Object.keys(totals).forEach(function (category) {
      totals[category] = Math.round(totals[category] * 100) / 100;
    });
    return totals;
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
