// UI + localStorage only. No rules here (rules are in logic.js).
(function () {
  var STORAGE_KEY = 'miniKhataData';
  var khata;

  function showMessage(text, isError) {
    var el = document.getElementById('msg');
    el.textContent = text;
    el.className = 'msg show ' + (isError ? 'err' : 'ok');
  }

  function clearMessage() {
    var el = document.getElementById('msg');
    el.textContent = '';
    el.className = 'msg';
  }

  function loadFromStorage() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(khata.getData()));
    } catch (e) {
      showMessage('Could not save data in this browser.', true);
    }
  }

  function formatHistoryItem(t) {
    var typeLabel = t.type === 'udhaar' ? 'Udhaar' : 'Payment';
    return t.date + ' — ' + typeLabel + ' — Rs ' + t.amount;
  }

  function digitsOnly(value, maxLength) {
    var digits = String(value).replace(/[^0-9]/g, '');
    return digits.slice(0, maxLength);
  }

  function wirePhoneInput(id) {
    var input = document.getElementById(id);
    input.addEventListener('input', function () {
      var clean = digitsOnly(input.value, 11);
      if (input.value !== clean) input.value = clean;
    });
  }

  function fillPhoneSuggestions(customers) {
    var list = document.getElementById('phoneList');
    if (!list) return;
    list.innerHTML = '';
    for (var i = 0; i < customers.length; i++) {
      var option = document.createElement('option');
      option.value = customers[i].phone;
      list.appendChild(option);
    }
  }

  function render() {
    var data = khata.getData();
    fillPhoneSuggestions(data.customers || []);
    var container = document.getElementById('cards');
    container.innerHTML = '';

    if (!data.customers || data.customers.length === 0) {
      container.innerHTML = '<p class="muted">No customers yet. Add one above.</p>';
      return;
    }

    for (var i = 0; i < data.customers.length; i++) {
      (function (cust) {
        var card = document.createElement('div');
        card.className = 'card';

        var balance = khata.getBalance(cust.phone);

        var html = '';
        html += '<h3>' + escapeHtml(cust.name) + '</h3>';
        html += '<div class="kv"><b>Phone:</b> ' + escapeHtml(cust.phone) + '</div>';
        html += '<div class="kv"><b>Limit:</b> Rs ' + cust.limit + '</div>';
        html += '<div class="kv"><b>Balance:</b> Rs ' + balance + '</div>';

        html += '<div class="history"><h4>History</h4>';
        if (!cust.transactions || cust.transactions.length === 0) {
          html += '<p class="small">No history yet.</p>';
        } else {
          html += '<ul class="hist-list">';
          for (var j = 0; j < cust.transactions.length; j++) {
            html += '<li>' + escapeHtml(formatHistoryItem(cust.transactions[j])) + '</li>';
          }
          html += '</ul>';
        }
        html += '</div>';

        html += '<div class="edit-box">';
        html += '<h4>Edit name and limit</h4>';
        html += '<form class="editForm">';
        html += '<div class="edit-row">';
        html += '<div><label>Name</label><input type="text" name="name" value="' + escapeAttr(cust.name) + '" required></div>';
        html += '<div><label>Limit (whole rupees, &gt; 0)</label><input type="number" step="1" min="1" name="limit" value="' + cust.limit + '" required></div>';
        html += '<div><button type="submit">Save</button></div>';
        html += '</div>';
        html += '<div class="small">Phone cannot be changed.</div>';
        html += '</form>';
        html += '</div>';

        card.innerHTML = html;

        // attach edit handler
        var form = card.querySelector('.editForm');
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          clearMessage();
          var newName = form.elements['name'].value;
          var newLimit = Number(form.elements['limit'].value);
          var res = khata.updateCustomer(cust.phone, { name: newName, limit: newLimit });
          if (!res.ok) {
            showMessage(res.error, true);
            return;
          }
          saveToStorage();
          render();
          showMessage('Customer updated.', false);
        });

        container.appendChild(card);
      })(data.customers[i]);
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\"/g, '&quot;');
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, '&#39;');
  }

  // Init
  wirePhoneInput('cPhone');
  wirePhoneInput('uPhone');
  wirePhoneInput('pPhone');
  var saved = loadFromStorage();
  khata = createKhata(saved || undefined);
  render();

  // Add customer
  document.getElementById('addCustomerForm').addEventListener('submit', function (e) {
    e.preventDefault();
    clearMessage();
    var name = document.getElementById('cName').value;
    var phone = digitsOnly(document.getElementById('cPhone').value, 11);
    var limit = Number(document.getElementById('cLimit').value);
    var res = khata.addCustomer({ name: name, phone: phone, limit: limit });
    if (!res.ok) {
      showMessage(res.error, true);
      return;
    }
    saveToStorage();
    render();
    e.target.reset();
    showMessage('Customer added.', false);
  });

  // Add udhaar
  document.getElementById('addUdhaarForm').addEventListener('submit', function (e) {
    e.preventDefault();
    clearMessage();
    var phone = digitsOnly(document.getElementById('uPhone').value, 11);
    var amount = Number(document.getElementById('uAmount').value);
    var date = document.getElementById('uDate').value;
    var res = khata.addUdhaar(phone, amount, date);
    if (!res.ok) {
      showMessage(res.error, true);
      return;
    }
    saveToStorage();
    render();
    e.target.reset();
    showMessage('Udhaar added.', false);
  });

  // Add payment
  document.getElementById('addPaymentForm').addEventListener('submit', function (e) {
    e.preventDefault();
    clearMessage();
    var phone = digitsOnly(document.getElementById('pPhone').value, 11);
    var amount = Number(document.getElementById('pAmount').value);
    var date = document.getElementById('pDate').value;
    var res = khata.addPayment(phone, amount, date);
    if (!res.ok) {
      showMessage(res.error, true);
      return;
    }
    saveToStorage();
    render();
    e.target.reset();
    showMessage('Payment added.', false);
  });
})();
