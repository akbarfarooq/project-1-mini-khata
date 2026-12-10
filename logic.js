// Rules only. No DOM, no localStorage.
function createKhata(savedData) {
  const state = {
    customers: []
  };

  function isWholeRupeesAboveZero(n) {
    return typeof n === 'number' && Number.isInteger(n) && n > 0;
  }

  function isValidPhone(phone) {
    return typeof phone === 'string' && /^[0-9]{11}$/.test(phone);
  }

  function isValidDate(dateStr) {
    if (typeof dateStr !== 'string') return false;
    var m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return false;
    var y = Number(m[1]);
    var mo = Number(m[2]);
    var d = Number(m[3]);
    if (mo < 1 || mo > 12) return false;
    if (d < 1 || d > 31) return false;
    var dt = new Date(y, mo - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d;
  }

  function findCustomer(phone) {
    for (var i = 0; i < state.customers.length; i++) {
      if (state.customers[i].phone === phone) return state.customers[i];
    }
    return null;
  }

  function calcBalance(cust) {
    var bal = 0;
    var tx = cust.transactions || [];
    for (var i = 0; i < tx.length; i++) {
      if (tx[i].type === 'udhaar') bal += tx[i].amount;
      if (tx[i].type === 'payment') bal -= tx[i].amount;
    }
    return bal;
  }

  // Load saved data if valid
  if (savedData && Array.isArray(savedData.customers)) {
    for (var ci = 0; ci < savedData.customers.length; ci++) {
      var sc = savedData.customers[ci];
      if (!sc || typeof sc.name !== 'string' || typeof sc.phone !== 'string') continue;
      // Old saved phones may contain dashes/spaces. Clean them, then require 11 digits.
      var savedPhone = sc.phone.replace(/[^0-9]/g, '');
      if (!isValidPhone(savedPhone)) continue;
      if (!isWholeRupeesAboveZero(sc.limit)) continue;
      var cust = { name: sc.name, phone: savedPhone, limit: sc.limit, transactions: [] };
      if (Array.isArray(sc.transactions)) {
        for (var ti = 0; ti < sc.transactions.length; ti++) {
          var t = sc.transactions[ti];
          if (!t) continue;
          if ((t.type === 'udhaar' || t.type === 'payment') && isWholeRupeesAboveZero(t.amount) && isValidDate(t.date)) {
            cust.transactions.push({ type: t.type, amount: t.amount, date: t.date });
          }
        }
      }
      // avoid duplicate phones in saved data: keep first
      if (!findCustomer(cust.phone)) state.customers.push(cust);
    }
  }

  return {
    addCustomer: function(obj) {
      var name = obj && obj.name;
      var phone = obj && obj.phone;
      var limit = obj && obj.limit;
      if (typeof name !== 'string' || name.trim() === '') {
        return { ok: false, error: 'Name is required.' };
      }
      if (typeof phone !== 'string' || phone === '') {
        return { ok: false, error: 'Phone is required.' };
      }
      if (!isValidPhone(phone)) {
        return { ok: false, error: 'Phone must be exactly 11 digits (numbers only).' };
      }
      if (!isWholeRupeesAboveZero(limit)) {
        return { ok: false, error: 'Limit must be a whole number greater than 0.' };
      }
      if (findCustomer(phone)) {
        return { ok: false, error: 'This customer cannot be added with those details.' };
      }
      state.customers.push({ name: name.trim(), phone: phone, limit: limit, transactions: [] });
      return { ok: true };
    },

    addUdhaar: function(phone, amount, date) {
      var cust = findCustomer(phone);
      if (!cust) {
        return { ok: false, error: 'Customer not found.' };
      }
      if (!isWholeRupeesAboveZero(amount)) {
        return { ok: false, error: 'Amount must be a whole number greater than 0.' };
      }
      if (!isValidDate(date)) {
        return { ok: false, error: 'Date must be in YYYY-MM-DD format.' };
      }
      var bal = calcBalance(cust);
      if (bal + amount > cust.limit) {
        return { ok: false, error: 'Adding this udhaar would exceed the limit.' };
      }
      cust.transactions.push({ type: 'udhaar', amount: amount, date: date });
      return { ok: true };
    },

    addPayment: function(phone, amount, date) {
      var cust = findCustomer(phone);
      if (!cust) {
        return { ok: false, error: 'Customer not found.' };
      }
      if (!isWholeRupeesAboveZero(amount)) {
        return { ok: false, error: 'Amount must be a whole number greater than 0.' };
      }
      if (!isValidDate(date)) {
        return { ok: false, error: 'Date must be in YYYY-MM-DD format.' };
      }
      var bal = calcBalance(cust);
      if (amount > bal) {
        return { ok: false, error: 'Payment cannot be more than the balance.' };
      }
      cust.transactions.push({ type: 'payment', amount: amount, date: date });
      return { ok: true };
    },

    updateCustomer: function(phone, updates) {
      var cust = findCustomer(phone);
      if (!cust) {
        return { ok: false, error: 'Customer not found.' };
      }

      var newName = cust.name;
      var newLimit = cust.limit;

      if (updates && updates.name !== undefined) {
        if (typeof updates.name !== 'string' || updates.name.trim() === '') {
          return { ok: false, error: 'Name is required.' };
        }
        newName = updates.name.trim();
      }

      if (updates && updates.limit !== undefined) {
        if (!isWholeRupeesAboveZero(updates.limit)) {
          return { ok: false, error: 'Limit must be a whole number greater than 0.' };
        }
        var bal = calcBalance(cust);
        if (updates.limit < bal) {
          return { ok: false, error: 'Limit cannot be lower than the current balance.' };
        }
        newLimit = updates.limit;
      }

      cust.name = newName;
      cust.limit = newLimit;
      return { ok: true };
    },

    getBalance: function(phone) {
      var cust = findCustomer(phone);
      if (!cust) return 0;
      return calcBalance(cust);
    },

    getData: function() {
      var out = { customers: [] };
      for (var i = 0; i < state.customers.length; i++) {
        var c = state.customers[i];
        var tc = [];
        for (var j = 0; j < (c.transactions || []).length; j++) {
          var t = c.transactions[j];
          tc.push({ type: t.type, amount: t.amount, date: t.date });
        }
        out.customers.push({ name: c.name, phone: c.phone, limit: c.limit, transactions: tc });
      }
      return out;
    }
  };
}
