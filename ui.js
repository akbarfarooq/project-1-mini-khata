// UI + localStorage only. No rules here (rules are in logic.js).
(function () {
  var STORAGE_KEY = 'miniKhataData';
  var khata;
  var openCards = {};
  var editingPhone = null;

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

  function showEditMessage(text, isError) {
    var el = document.getElementById('editMsg');
    el.textContent = text;
    el.className = 'msg ' + (text ? 'show ' : '') + (isError ? 'err' : 'ok');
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

  function render() {
    var data = khata.getData();
    fillPhoneSuggestions(data.customers || []);
    var container = document.getElementById('cards');
    container.innerHTML = '';

    if (!data.customers || data.customers.length === 0) {
      container.innerHTML = '<p class="muted">No customers yet. Add one above.</p>';
      return;
    }

    // Newest added first: reverse a copy of the saved order.
    var list = data.customers.slice().reverse();

    for (var i = 0; i < list.length; i++) {
      (function (cust) {
        var isOpen = !!openCards[cust.phone];
        var balance = khata.getBalance(cust.phone);
        var card = document.createElement('div');
        card.className = 'card' + (isOpen ? ' open' : '');
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

        var html = '';
        html += '<div class="card-summary">';
        html += '<span><b>Name:</b> ' + escapeHtml(cust.name) + '</span>';
        html += '<span><b>Phone:</b> ' + escapeHtml(cust.phone) + '</span>';
        html += '<span><b>Balance:</b> Rs ' + balance + '</span>';
        html += '</div>';

        if (isOpen) {
          html += '<div class="details">';
          html += '<div class="kv"><b>Limit:</b> Rs ' + cust.limit + '</div>';
          html += '<div class="history"><h4>History (newest first)</h4>';
          if (!cust.transactions || cust.transactions.length === 0) {
            html += '<p class="small">No history yet.</p>';
          } else {
            var txs = cust.transactions.slice().reverse();
            html += '<ul class="hist-list">';
            for (var j = 0; j < txs.length; j++) {
              html += '<li>' + escapeHtml(formatHistoryItem(txs[j])) + '</li>';
            }
            html += '</ul>';
          }
          html += '</div>';
          html += '<button type="button" class="editBtn">Edit</button>';
          html += '</div>';
        }

        card.innerHTML = html;

        function toggleCard() {
          if (openCards[cust.phone]) {
            delete openCards[cust.phone];
          } else {
            openCards[cust.phone] = true;
          }
          render();
        }

        card.addEventListener('click', function (e) {
          if (e.target && e.target.closest && e.target.closest('.editBtn')) return;
          toggleCard();
        });
        card.addEventListener('keydown', function (e) {
          if (e.target !== card) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleCard();
          }
        });

        var editBtn = card.querySelector('.editBtn');
        if (editBtn) {
          editBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            openEdit(cust);
          });
        }

        container.appendChild(card);
      })(list[i]);
    }
  }

  function openEdit(cust) {
    editingPhone = cust.phone;
    document.getElementById('editName').value = cust.name;
    document.getElementById('editPhoneDisplay').value = cust.phone;
    document.getElementById('editLimit').value = cust.limit;
    showEditMessage('', false);
    document.getElementById('editOverlay').hidden = false;
    document.getElementById('editName').focus();
  }

  function closeEdit() {
    document.getElementById('editOverlay').hidden = true;
    editingPhone = null;
    showEditMessage('', false);
  }

  function activateTab(tabName) {
    var tabs = document.querySelectorAll('.tab');
    for (var i = 0; i < tabs.length; i++) {
      var active = tabs[i].getAttribute('data-tab') === tabName;
      tabs[i].classList.toggle('active', active);
      tabs[i].setAttribute('aria-selected', active ? 'true' : 'false');
    }
    var panels = document.querySelectorAll('.form-panel');
    for (var j = 0; j < panels.length; j++) {
      panels[j].hidden = panels[j].id !== 'panel-' + tabName;
    }
  }

  // Init
  wirePhoneInput('cPhone');
  wirePhoneInput('uPhone');
  wirePhoneInput('pPhone');

  var tabs = document.querySelectorAll('.tab');
  for (var t = 0; t < tabs.length; t++) {
    (function (tab) {
      tab.addEventListener('click', function () {
        activateTab(tab.getAttribute('data-tab'));
      });
    })(tabs[t]);
  }

  document.getElementById('cancelEdit').addEventListener('click', closeEdit);
  document.getElementById('editOverlay').addEventListener('click', function (e) {
    if (e.target === this) closeEdit();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !document.getElementById('editOverlay').hidden) closeEdit();
  });
  document.getElementById('editForm').addEventListener('submit', function (e) {
    e.preventDefault();
    showEditMessage('', false);
    if (!editingPhone) return;
    var name = document.getElementById('editName').value;
    var limit = Number(document.getElementById('editLimit').value);
    var res = khata.updateCustomer(editingPhone, { name: name, limit: limit });
    if (!res.ok) {
      showEditMessage(res.error, true);
      return;
    }
    saveToStorage();
    closeEdit();
    render();
    showMessage('Customer updated.', false);
  });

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
