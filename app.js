/* ============================================
   HIMAL SUPPLIERS — BILLING SYSTEM
   Application Logic
   ============================================ */

(function () {
  'use strict';

  // ==================== CONSTANTS ====================
  const VAT_RATE = 0.13;
  const STORAGE_KEY = 'himalSuppliers_invoices';
  const CUSTOMERS_STORAGE_KEY = 'himalSuppliers_customers';
  const COMPANY_STORAGE_KEY = 'himalSuppliers_company';
  
  let COMPANY = JSON.parse(localStorage.getItem(COMPANY_STORAGE_KEY)) || {
    name: 'Himal Suppliers',
    address: 'Kathmandu, Nepal',
    phone: '+977-1-XXXXXXX',
    email: 'info@himalsuppliers.com',
    pan: '600XXXXXX',
  };
  const UNITS = ['Pcs', 'Kg', 'Ltr', 'Mtr', 'Box', 'Set', 'Dozen', 'Bag', 'Lot'];

  // ==================== THEME LOGIC ====================
  const savedTheme = localStorage.getItem('himalSuppliers_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);

  // Restore sidebar collapsed state immediately to prevent layout flash
  const savedSidebarCollapsed = localStorage.getItem('himalSuppliers_sidebarCollapsed');
  if (savedSidebarCollapsed === 'true') {
    document.body.classList.add('sidebar-collapsed');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const themeToggleBtn = document.getElementById('btn-toggle-theme');
    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('himalSuppliers_theme', newTheme);
        
        // Toggle moon/sun icon
        const icon = themeToggleBtn.querySelector('svg');
        if (newTheme === 'light') {
          // Sun icon
          icon.innerHTML = '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
        } else {
          // Moon icon
          icon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
        }
      });

      // Set initial icon on load
      if (savedTheme === 'light') {
        themeToggleBtn.querySelector('svg').innerHTML = '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
      }
    }
  });

  // ==================== DOM REFERENCES ====================
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const sidebar = $('#sidebar');
  const menuToggle = $('#menu-toggle');
  const topbarTitle = $('#topbar-title');
  const topbarDate = $('#topbar-date');
  const navItems = $$('.nav-item, .bottom-nav-item');
  const views = $$('.view');

  // Dashboard
  const dashTotalInvoices = $('#dash-total-invoices');
  const dashTotalRevenue = $('#dash-total-revenue');
  const dashTotalVat = $('#dash-total-vat');
  const dashThisMonth = $('#dash-this-month');
  const recentInvoicesBody = $('#recent-invoices-body');

  // Invoice form
  const invoiceForm = $('#invoice-form');
  const newInvoiceNumber = $('#new-invoice-number');
  const customerName = $('#customer-name');
  const customerAddress = $('#customer-address');
  const customerPhone = $('#customer-phone');
  const customerPan = $('#customer-pan');
  const invoiceDate = $('#invoice-date');
  const invoiceDateBS = $('#invoice-date-bs');
  const itemsBody = $('#items-body');
  const btnAddItem = $('#btn-add-item');
  const subtotalDisplay = $('#subtotal-display');
  const vatDisplay = $('#vat-display');
  const discountInput = $('#discount-input');
  const discountDisplay = $('#discount-display');
  const grandTotalDisplay = $('#grand-total-display');
  const invoiceNotes = $('#invoice-notes');

  // Invoices list
  const allInvoicesBody = $('#all-invoices-body');
  const invoiceSearch = $('#invoice-search');

  // Preview modal
  const previewModal = $('#preview-modal');
  const printArea = $('#invoice-print-area');
  const btnPrint = $('#btn-print');
  const btnClosePreview = $('#btn-close-preview');

  // Delete modal
  const deleteModal = $('#delete-modal');
  const btnCloseDelete = $('#btn-close-delete');
  const btnCancelDelete = $('#btn-cancel-delete');
  const btnConfirmDelete = $('#btn-confirm-delete');

  // Toast
  const toastContainer = $('#toast-container');

  // Customer autocomplete
  const customerAutocomplete = $('#customer-autocomplete');

  // Customers section
  const customerForm = $('#customer-form');
  const custNameInput = $('#cust-name');
  const custAddressInput = $('#cust-address');
  const custPhoneInput = $('#cust-phone');
  const custPanInput = $('#cust-pan');
  const customersTableBody = $('#customers-table-body');
  const customerSearchInput = $('#customer-search');
  const btnSaveCustomer = $('#btn-save-customer');
  const btnCancelCustomer = $('#btn-cancel-customer');
  const customerFormTitle = $('#customer-form-title');
  const customerFormPanel = $('#customer-form-panel');
  const btnShowCustomerForm = $('#btn-show-customer-form');

  // ==================== STATE ====================
  let invoices = [];
  let customers = [];
  let editingInvoiceId = null;
  let deletingInvoiceId = null;
  let editingCustomerId = null;
  let deletingCustomerId = null;
  let acActiveIndex = -1;

  // ==================== UTILITIES ====================
  function formatCurrency(amount) {
    return 'Rs. ' + Number(amount).toLocaleString('en-NP', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  }

  function getNextInvoiceNumber() {
    if (invoices.length === 0) return 'INV-001';
    const nums = invoices.map((inv) => {
      const match = inv.number.match(/INV-(\d+)/);
      return match ? parseInt(match[1], 10) : 0;
    });
    const next = Math.max(...nums) + 1;
    return 'INV-' + String(next).padStart(3, '0');
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  // ==================== NEPALI BS DATE HELPERS ====================
  const BS_MONTHS = ['Baisakh', 'Jestha', 'Asar', 'Shrawan', 'Bhadra', 'Aswin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'];

  /** Convert AD ISO string (YYYY-MM-DD) to BS string (YYYY-MM-DD) */
  function adToBS(isoAD) {
    if (!isoAD) return '';
    try {
      const d = new Date(isoAD + 'T00:00:00');
      const np = new (NepaliDate.default || NepaliDate)(d);
      return np.format('YYYY-MM-DD');
    } catch (e) {
      console.warn('AD→BS conversion failed:', e);
      return '';
    }
  }

  /** Convert BS string (YYYY-MM-DD) to AD ISO string (YYYY-MM-DD) */
  function bsToAD(bsStr) {
    if (!bsStr) return '';
    try {
      const np = new (NepaliDate.default || NepaliDate)(bsStr);
      const jsDate = np.toJsDate();
      const y = jsDate.getFullYear();
      const m = String(jsDate.getMonth() + 1).padStart(2, '0');
      const dd = String(jsDate.getDate()).padStart(2, '0');
      return `${y}-${m}-${dd}`;
    } catch (e) {
      console.warn('BS→AD conversion failed:', e);
      return '';
    }
  }

  /** Format BS ISO string to human-readable (e.g. "11 Jestha, 2083") */
  function formatBSDate(bsStr) {
    if (!bsStr) return '—';
    try {
      const np = new (NepaliDate.default || NepaliDate)(bsStr);
      return np.format('DD MMMM, YYYY');
    } catch (e) {
      return bsStr;
    }
  }

  /** Format BS from AD ISO (convenience: AD iso → pretty BS string) */
  function formatBSFromAD(isoAD) {
    return formatBSDate(adToBS(isoAD));
  }

  // ==================== BIDIRECTIONAL DATE SYNC ====================
  function syncADtoBS(adInput, bsInput) {
    const bs = adToBS(adInput.value);
    if (bs) bsInput.value = bs;
  }

  function syncBStoAD(bsInput, adInput) {
    const ad = bsToAD(bsInput.value);
    if (ad) adInput.value = ad;
  }

  invoiceDate.addEventListener('change', () => syncADtoBS(invoiceDate, invoiceDateBS));
  invoiceDateBS.addEventListener('change', () => syncBStoAD(invoiceDateBS, invoiceDate));
  invoiceDateBS.addEventListener('blur', () => syncBStoAD(invoiceDateBS, invoiceDate));

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('out');
      toast.addEventListener('animationend', () => toast.remove());
    }, 3000);
  }

  // ==================== NUMBER TO WORDS ====================
  function numberToWords(num) {
    if (num === 0) return 'Zero';
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
      'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function convertGroup(n) {
      if (n === 0) return '';
      if (n < 20) return ones[n];
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
      return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + convertGroup(n % 100) : '');
    }

    // Nepali numbering: uses Crore (10M), Lakh (100K), Thousand, Hundred
    const parts = [];
    const absNum = Math.floor(Math.abs(num));

    const crore = Math.floor(absNum / 10000000);
    const lakh = Math.floor((absNum % 10000000) / 100000);
    const thousand = Math.floor((absNum % 100000) / 1000);
    const remainder = absNum % 1000;

    if (crore > 0) parts.push(convertGroup(crore) + ' Crore');
    if (lakh > 0) parts.push(convertGroup(lakh) + ' Lakh');
    if (thousand > 0) parts.push(convertGroup(thousand) + ' Thousand');
    if (remainder > 0) parts.push(convertGroup(remainder));

    return parts.join(' ');
  }

  function amountToWords(amount) {
    const amt = Math.abs(amount);
    const rupees = Math.floor(amt);
    const paisa = Math.round((amt - rupees) * 100);

    let result = 'Rupees ' + numberToWords(rupees);
    if (paisa > 0) {
      result += ' and ' + numberToWords(paisa) + ' Paisa';
    }
    result += ' Only';
    return result;
  }

  // ==================== STORAGE ====================
  function loadInvoices() {
    try {
      invoices = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      invoices = [];
    }
  }

  function saveInvoices() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
  }

  function loadCustomers() {
    try {
      customers = JSON.parse(localStorage.getItem(CUSTOMERS_STORAGE_KEY)) || [];
    } catch {
      customers = [];
    }
  }

  function saveCustomers() {
    localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(customers));
  }

  // ==================== NAVIGATION ====================
  function switchView(viewName) {
    views.forEach((v) => v.classList.remove('active'));
    navItems.forEach((n) => n.classList.remove('active'));
    const view = $(`#view-${viewName}`);
    const navs = $$(`[data-view="${viewName}"]`);
    if (view) view.classList.add('active');
    if (navs) navs.forEach(nav => nav.classList.add('active'));

    const titles = {
      dashboard: 'Dashboard',
      'new-invoice': 'New Invoice',
      invoices: 'All Invoices',
      customers: 'Manage Customers',
      profile: 'Profile & Settings',
    };
    if (topbarTitle) topbarTitle.textContent = titles[viewName] || '';
    sidebar.classList.remove('open');
  }

  navItems.forEach((item) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const view = item.dataset.view;
      switchView(view);
      if (view === 'new-invoice') setupNewInvoice();
      if (view === 'invoices') renderAllInvoices();
      if (view === 'dashboard') renderDashboard();
      if (view === 'customers') renderCustomersTable();
      if (view === 'profile') renderSettings();
    });
  });

  $('#btn-goto-new').addEventListener('click', () => {
    switchView('new-invoice');
    setupNewInvoice();
  });



  menuToggle.addEventListener('click', () => {
    document.body.classList.toggle('sidebar-collapsed');
    localStorage.setItem('himalSuppliers_sidebarCollapsed',
      document.body.classList.contains('sidebar-collapsed'));
  });

  // ==================== DASHBOARD ====================
  function renderDashboard() {
    loadInvoices();
    const total = invoices.length;
    const revenue = invoices.reduce((s, i) => s + (i.grandTotal || 0), 0);
    const vat = invoices.reduce((s, i) => s + (i.vatAmount || 0), 0);

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    
    const thisMonthTotal = invoices
      .filter((i) => i.date >= startOfMonth)
      .reduce((s, i) => s + (i.grandTotal || 0), 0);

    // Animate stat values
    animateValue(dashTotalInvoices, total, false);
    dashTotalRevenue.textContent = formatCurrency(revenue);
    dashTotalVat.textContent = formatCurrency(vat);
    dashThisMonth.textContent = formatCurrency(thisMonthTotal);

    // Update Neumorphic mobile header greeting
    const greetingTitle = $('#greeting-title');
    if (greetingTitle) {
      const firstName = COMPANY.name.split(' ')[0] || 'User';
      greetingTitle.textContent = `Hi, ${firstName} 👋`;
    }

    // Recent invoices (newest first)
    const recent = [...invoices].reverse().slice(0, 5);
    if (recent.length === 0) {
      recentInvoicesBody.innerHTML = `
        <tr class="empty-row">
          <td colspan="7">
            <div class="empty-state-mini">
              <p>No invoices yet. Create your first invoice!</p>
            </div>
          </td>
        </tr>`;
      return;
    }

    recentInvoicesBody.innerHTML = recent
      .map(
        (inv) => `
      <tr>
        <td data-label="No."><strong>${inv.number}</strong></td>
        <td data-label="Customer">${inv.customerName}</td>
        <td data-label="Date">${inv.dateBS ? formatBSDate(inv.dateBS) : formatBSFromAD(inv.date)}</td>
        <td data-label="Subtotal">${formatCurrency(inv.subtotal)}</td>
        <td data-label="VAT">${formatCurrency(inv.vatAmount)}</td>
        <td data-label="Total"><strong>${formatCurrency(inv.grandTotal)}</strong></td>
        <td data-label="Action" class="actions-cell">
          <button class="btn-icon" onclick="app.viewInvoice('${inv.id}')" title="View">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          <button class="btn-icon" onclick="app.editInvoice('${inv.id}')" title="Edit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon delete" onclick="app.promptDelete('${inv.id}')" title="Delete">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </td>
      </tr>`
      )
      .join('');
  }

  function animateValue(el, target, isCurrency) {
    el.textContent = isCurrency ? formatCurrency(target) : target;
  }

  // ==================== ITEMS TABLE ====================
  function createItemRow(item = {}) {
    const tr = document.createElement('tr');
    const rowIndex = itemsBody.children.length + 1;
    tr.innerHTML = `
      <td class="col-sn">${rowIndex}</td>
      <td class="col-desc"><input type="text" placeholder="Item description" value="${item.description || ''}" class="item-desc" /></td>
      <td class="col-qty"><input type="number" min="0" step="1" value="${item.qty || 1}" class="item-qty" /></td>
      <td class="col-unit">
        <select class="item-unit">
          ${UNITS.map((u) => `<option value="${u}" ${item.unit === u ? 'selected' : ''}>${u}</option>`).join('')}
        </select>
      </td>
      <td class="col-rate"><input type="number" min="0" step="0.01" value="${item.rate || ''}" placeholder="0.00" class="item-rate" /></td>
      <td class="col-amount"><span class="item-amount">${formatCurrency(item.amount || 0)}</span></td>
      <td class="col-action">
        <button type="button" class="btn-icon delete btn-remove-item" title="Remove">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </td>
    `;

    // Events
    const qtyInput = tr.querySelector('.item-qty');
    const rateInput = tr.querySelector('.item-rate');
    const amountSpan = tr.querySelector('.item-amount');
    const removeBtn = tr.querySelector('.btn-remove-item');

    const calcRow = () => {
      const qty = parseFloat(qtyInput.value) || 0;
      const rate = parseFloat(rateInput.value) || 0;
      const amount = qty * rate;
      amountSpan.textContent = formatCurrency(amount);
      recalcTotals();
    };

    qtyInput.addEventListener('input', calcRow);
    rateInput.addEventListener('input', calcRow);
    removeBtn.addEventListener('click', () => {
      tr.remove();
      renumberItems();
      recalcTotals();
    });

    return tr;
  }

  function renumberItems() {
    const rows = itemsBody.querySelectorAll('tr');
    rows.forEach((row, i) => {
      row.querySelector('.col-sn').textContent = i + 1;
    });
  }

  function recalcTotals() {
    let subtotal = 0;
    itemsBody.querySelectorAll('tr').forEach((row) => {
      const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
      const rate = parseFloat(row.querySelector('.item-rate').value) || 0;
      subtotal += qty * rate;
    });
    const vat = subtotal * VAT_RATE;
    const discount = parseFloat(discountInput.value) || 0;
    const grandTotal = subtotal + vat - discount;

    subtotalDisplay.textContent = formatCurrency(subtotal);
    vatDisplay.textContent = formatCurrency(vat);
    discountDisplay.textContent = '- ' + formatCurrency(discount);
    grandTotalDisplay.textContent = formatCurrency(Math.max(0, grandTotal));
  }

  btnAddItem.addEventListener('click', () => {
    itemsBody.appendChild(createItemRow());
  });

  discountInput.addEventListener('input', recalcTotals);

  // ==================== NEW INVOICE SETUP ====================
  function setupNewInvoice() {
    try {
      loadInvoices();
      editingInvoiceId = null;
      invoiceForm.reset();
      itemsBody.innerHTML = '';
      
      const today = todayISO();
      invoiceDate.value = today;
      invoiceDate.defaultValue = today;

      const bsToday = adToBS(today);
      invoiceDateBS.value = bsToday;
      invoiceDateBS.defaultValue = bsToday;

      discountInput.value = '0';
      newInvoiceNumber.textContent = getNextInvoiceNumber();

      if (itemsBody.children.length === 0) {
        for (let i = 0; i < 3; i++) itemsBody.appendChild(createItemRow());
      }
      
      recalcTotals();
    } catch (e) {
      console.error('Error in setupNewInvoice:', e);
    }
  }

  // ==================== SAVE INVOICE ====================
  invoiceForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = customerName.value.trim();
    if (!name) {
      showToast('Please enter a customer name.', 'error');
      customerName.focus();
      return;
    }

    // Collect items
    const items = [];
    let hasItems = false;
    itemsBody.querySelectorAll('tr').forEach((row) => {
      const desc = row.querySelector('.item-desc').value.trim();
      const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
      const unit = row.querySelector('.item-unit').value;
      const rate = parseFloat(row.querySelector('.item-rate').value) || 0;
      if (desc && qty > 0 && rate > 0) {
        hasItems = true;
        items.push({ description: desc, qty, unit, rate, amount: qty * rate });
      }
    });

    if (!hasItems) {
      showToast('Please add at least one item with description, quantity, and rate.', 'error');
      return;
    }

    const subtotal = items.reduce((s, i) => s + i.amount, 0);
    const vatAmount = subtotal * VAT_RATE;
    const discount = parseFloat(discountInput.value) || 0;
    const grandTotal = Math.max(0, subtotal + vatAmount - discount);

    const invoiceData = {
      id: editingInvoiceId || generateId(),
      number: editingInvoiceId
        ? invoices.find((i) => i.id === editingInvoiceId)?.number || newInvoiceNumber.textContent
        : newInvoiceNumber.textContent,
      customerName: name,
      customerAddress: customerAddress.value.trim(),
      customerPhone: customerPhone.value.trim(),
      customerPan: customerPan.value.trim(),
      date: invoiceDate.value,
      dateBS: invoiceDateBS.value.trim(),
      items,
      subtotal,
      vatAmount,
      discount,
      grandTotal,
      grandTotalInWords: amountToWords(grandTotal),
      notes: invoiceNotes.value.trim(),
      createdAt: editingInvoiceId
        ? invoices.find((i) => i.id === editingInvoiceId)?.createdAt || new Date().toISOString()
        : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (editingInvoiceId) {
      const idx = invoices.findIndex((i) => i.id === editingInvoiceId);
      if (idx !== -1) invoices[idx] = invoiceData;
      showToast('Invoice updated successfully!', 'success');
    } else {
      invoices.push(invoiceData);
      showToast('Invoice saved successfully!', 'success');
    }

    saveInvoices();

    // Auto-save new customer if not exists
    loadCustomers();
    const existingCustomer = customers.find(c => c.name.toLowerCase() === name.toLowerCase());
    if (!existingCustomer) {
      customers.push({
        id: generateId(),
        name: name,
        address: customerAddress.value.trim(),
        phone: customerPhone.value.trim(),
        pan: customerPan.value.trim(),
      });
      saveCustomers();
    } else {
      // Overwrite and update existing customer details if new ones are provided in the invoice
      let updated = false;
      const newAddress = customerAddress.value.trim();
      const newPhone = customerPhone.value.trim();
      const newPan = customerPan.value.trim();
      
      if (newAddress && existingCustomer.address !== newAddress) { existingCustomer.address = newAddress; updated = true; }
      if (newPhone && existingCustomer.phone !== newPhone) { existingCustomer.phone = newPhone; updated = true; }
      if (newPan && existingCustomer.pan !== newPan) { existingCustomer.pan = newPan; updated = true; }
      
      if (updated) saveCustomers();
    }

    editingInvoiceId = null;
    switchView('dashboard');
    renderDashboard();
  });

  // ==================== CLEAR FORM ====================
  $('#btn-clear-form').addEventListener('click', () => {
    if (confirm('Clear all fields?')) {
      setupNewInvoice();
      showToast('Form cleared.', 'info');
    }
  });

  // ==================== PREVIEW ====================
  function showPreview(invoiceData) {
    printArea.innerHTML = buildInvoiceHTML(invoiceData);
    previewModal.classList.add('show');
  }

  $('#btn-preview').addEventListener('click', () => {
    // Build a temp invoice from form
    const items = [];
    itemsBody.querySelectorAll('tr').forEach((row) => {
      const desc = row.querySelector('.item-desc').value.trim();
      const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
      const unit = row.querySelector('.item-unit').value;
      const rate = parseFloat(row.querySelector('.item-rate').value) || 0;
      if (desc && qty > 0 && rate > 0) {
        items.push({ description: desc, qty, unit, rate, amount: qty * rate });
      }
    });
    if (items.length === 0) {
      showToast('Add at least one item to preview.', 'error');
      return;
    }
    const subtotal = items.reduce((s, i) => s + i.amount, 0);
    const vatAmount = subtotal * VAT_RATE;
    const discount = parseFloat(discountInput.value) || 0;
    const grandTotal = Math.max(0, subtotal + vatAmount - discount);
    const temp = {
      number: newInvoiceNumber.textContent,
      customerName: customerName.value.trim() || 'Customer',
      customerAddress: customerAddress.value.trim(),
      customerPhone: customerPhone.value.trim(),
      customerPan: customerPan.value.trim(),
      date: invoiceDate.value || todayISO(),
      dateBS: invoiceDateBS.value.trim() || adToBS(invoiceDate.value || todayISO()),
      items,
      subtotal,
      vatAmount,
      discount,
      grandTotal,
      grandTotalInWords: amountToWords(grandTotal),
      notes: invoiceNotes.value.trim(),
    };
    showPreview(temp);
  });

  function buildInvoiceHTML(inv) {
    const itemsRows = inv.items
      .map(
        (item, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${item.description}</td>
        <td class="text-right">${item.qty}</td>
        <td>${item.unit}</td>
        <td class="text-right">${formatCurrency(item.rate)}</td>
        <td class="text-right">${formatCurrency(item.amount)}</td>
      </tr>`
      )
      .join('');

    return `
      <div class="inv-header">
        <div class="inv-company">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
            <img src="logo.png" alt="Himal Suppliers Logo" style="width: 70px; height: auto;">
            <h2 style="margin-bottom: 0;">${COMPANY.name}</h2>
          </div>
          <p>${COMPANY.address}<br>Phone: ${COMPANY.phone}<br>Email: ${COMPANY.email}<br>PAN: ${COMPANY.pan}</p>
        </div>
        <div class="inv-meta">
          <h3>INVOICE</h3>
          <p><strong>Invoice #:</strong> ${inv.number}</p>
          <p><strong>Date (BS):</strong> ${inv.dateBS ? formatBSDate(inv.dateBS) : formatBSFromAD(inv.date)}</p>
          <p style="font-size: 0.72rem; color: #999;">AD: ${formatDate(inv.date)}</p>
        </div>
      </div>

      <div class="inv-parties">
        <div class="inv-party">
          <h4>Bill To</h4>
          <p><strong>${inv.customerName}</strong></p>
          ${inv.customerAddress ? `<p>${inv.customerAddress}</p>` : ''}
          ${inv.customerPhone ? `<p>Phone: ${inv.customerPhone}</p>` : ''}
          ${inv.customerPan ? `<p>PAN/VAT: ${inv.customerPan}</p>` : ''}
        </div>
        <div class="inv-party">
          <h4>From</h4>
          <p><strong>${COMPANY.name}</strong></p>
          <p>${COMPANY.address}</p>
          <p>PAN: ${COMPANY.pan}</p>
        </div>
      </div>

      <table class="inv-items-table">
        <thead>
          <tr>
            <th>S.N.</th>
            <th>Description</th>
            <th class="text-right">Qty</th>
            <th>Unit</th>
            <th class="text-right">Rate</th>
            <th class="text-right">Amount</th>
          </tr>
        </thead>
        <tbody>${itemsRows}</tbody>
      </table>

      <div class="inv-totals">
        <div class="inv-totals-box">
          <div class="inv-totals-row">
            <span>Subtotal</span>
            <span>${formatCurrency(inv.subtotal)}</span>
          </div>
          <div class="inv-totals-row vat-highlight">
            <span>VAT (13%)</span>
            <span>${formatCurrency(inv.vatAmount)}</span>
          </div>
          ${inv.discount > 0 ? `<div class="inv-totals-row"><span>Discount</span><span>- ${formatCurrency(inv.discount)}</span></div>` : ''}
          <div class="inv-totals-row grand">
            <span>Grand Total</span>
            <span>${formatCurrency(inv.grandTotal)}</span>
          </div>
        </div>
      </div>

      <div class="inv-amount-words">
        <strong>Amount in Words:</strong> ${inv.grandTotalInWords || amountToWords(inv.grandTotal)}
      </div>

      <div class="inv-footer">
        <div class="inv-notes">
          ${inv.notes ? `<strong>Notes:</strong><br>${inv.notes}` : '<em>Thank you for your business!</em>'}
        </div>
        <div class="inv-signature">
          <div class="sig-line"></div>
          <p>Hanjla</p>
        </div>
      </div>
    `;
  }

  // Close preview
  btnClosePreview.addEventListener('click', () => previewModal.classList.remove('show'));
  previewModal.addEventListener('click', (e) => {
    if (e.target === previewModal) previewModal.classList.remove('show');
  });

  // Print
  btnPrint.addEventListener('click', () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice - ${COMPANY.name}</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;600;700;800&display=swap" rel="stylesheet">
        <style>
          @page { margin: 0; }
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Inter', sans-serif; padding: 20mm; color: #1a1a2e; font-size: 14px; line-height: 1.5; }
          h2, h3, h4 { font-family: 'Outfit', sans-serif; }
          .inv-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; padding-bottom: 20px; border-bottom: 3px solid #638cff; }
          .inv-company h2 { font-size: 1.6rem; margin-bottom: 4px; }
          .inv-company p { font-size: 0.82rem; color: #555; line-height: 1.5; }
          .inv-meta { text-align: right; }
          .inv-meta h3 { font-size: 1.5rem; color: #638cff; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.08em; }
          .inv-meta p { font-size: 0.82rem; color: #555; margin-bottom: 2px; }
          .inv-parties { display: flex; justify-content: space-between; margin-bottom: 28px; gap: 20px; }
          .inv-party h4 { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.1em; color: #999; margin-bottom: 6px; }
          .inv-party p { font-size: 0.88rem; color: #333; margin-bottom: 2px; }
          .inv-items-table { width: 100%; border-collapse: collapse; margin-bottom: 28px; }
          .inv-items-table th { background: #f0f4ff; padding: 10px 12px; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; color: #555; text-align: left; border-bottom: 2px solid #ddd; }
          .inv-items-table td { padding: 10px 12px; font-size: 0.88rem; border-bottom: 1px solid #eee; color: #333; }
          .text-right { text-align: right; }
          .inv-totals { display: flex; justify-content: flex-end; margin-bottom: 28px; }
          .inv-totals-box { width: 300px; }
          .inv-totals-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 0.88rem; color: #555; }
          .inv-totals-row + .inv-totals-row { border-top: 1px solid #eee; }
          .inv-totals-row.grand { font-size: 1.15rem; font-weight: 800; color: #1a1a2e; border-top: 2px solid #638cff; padding-top: 12px; margin-top: 4px; }
          .inv-totals-row.vat-highlight { color: #e67e22; font-weight: 600; }
          .inv-amount-words { background: #f0f4ff; border: 1px solid #d6e0ff; border-radius: 6px; padding: 12px 16px; margin-bottom: 24px; font-size: 0.88rem; color: #333; line-height: 1.6; }
          .inv-amount-words strong { color: #555; margin-right: 6px; }
          .inv-footer { border-top: 1px solid #eee; padding-top: 16px; display: flex; justify-content: space-between; align-items: flex-end; }
          .inv-notes { font-size: 0.82rem; color: #777; max-width: 60%; }
          .inv-notes strong { color: #555; }
          .inv-signature { text-align: center; }
          .sig-line { width: 160px; border-top: 1px solid #999; margin-bottom: 4px; }
          .inv-signature p { font-size: 0.75rem; color: #999; }
          @media print { body { padding: 15mm; } }
        </style>
      </head>
      <body>
        ${printArea.innerHTML}
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 500);
  });

  // ==================== ALL INVOICES ====================
  function renderAllInvoices(filter = '') {
    loadInvoices();
    let list = [...invoices].reverse(); // Newest first
    if (filter) {
      const f = filter.toLowerCase();
      list = list.filter(
        (inv) =>
          inv.number.toLowerCase().includes(f) ||
          inv.customerName.toLowerCase().includes(f) ||
          inv.date.includes(f)
      );
    }

    if (list.length === 0) {
      allInvoicesBody.innerHTML = `
        <tr class="empty-row">
          <td colspan="7">
            <div class="empty-state-mini"><p>No invoices found.</p></div>
          </td>
        </tr>`;
      return;
    }

    allInvoicesBody.innerHTML = list
      .map(
        (inv) => `
      <tr>
        <td data-label="No."><strong>${inv.number}</strong></td>
        <td data-label="Customer">${inv.customerName}</td>
        <td data-label="Date">${inv.dateBS ? formatBSDate(inv.dateBS) : formatBSFromAD(inv.date)}</td>
        <td data-label="Subtotal">${formatCurrency(inv.subtotal)}</td>
        <td data-label="VAT">${formatCurrency(inv.vatAmount)}</td>
        <td data-label="Total"><strong>${formatCurrency(inv.grandTotal)}</strong></td>
        <td data-label="Action" class="actions-cell">
          <button class="btn-icon" onclick="app.viewInvoice('${inv.id}')" title="View">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          <button class="btn-icon" onclick="app.editInvoice('${inv.id}')" title="Edit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon delete" onclick="app.promptDelete('${inv.id}')" title="Delete">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </td>
      </tr>`
      )
      .join('');
  }

  invoiceSearch.addEventListener('input', (e) => {
    renderAllInvoices(e.target.value.trim());
  });

  // ==================== VIEW / EDIT / DELETE ====================
  window.app = {
    viewInvoice(id) {
      loadInvoices();
      const inv = invoices.find((i) => i.id === id);
      if (!inv) return showToast('Invoice not found.', 'error');
      showPreview(inv);
    },

    editInvoice(id) {
      loadInvoices();
      const inv = invoices.find((i) => i.id === id);
      if (!inv) return showToast('Invoice not found.', 'error');

      editingInvoiceId = id;
      switchView('new-invoice');
      if (topbarTitle) topbarTitle.textContent = `Edit Invoice — ${inv.number}`;

      // Fill form
      newInvoiceNumber.textContent = inv.number;
      customerName.value = inv.customerName;
      customerAddress.value = inv.customerAddress || '';
      customerPhone.value = inv.customerPhone || '';
      customerPan.value = inv.customerPan || '';
      invoiceDate.value = inv.date;
      invoiceDateBS.value = inv.dateBS || adToBS(inv.date);
      invoiceNotes.value = inv.notes || '';
      discountInput.value = inv.discount || 0;

      itemsBody.innerHTML = '';
      inv.items.forEach((item) => itemsBody.appendChild(createItemRow(item)));
      recalcTotals();
    },

    promptDelete(id) {
      deletingInvoiceId = id;
      deletingCustomerId = null;
      const modalText = deleteModal.querySelector('.modal-body-text');
      modalText.textContent = 'Are you sure you want to delete this invoice? This action cannot be undone.';
      deleteModal.classList.add('show');
    },
  };

  // Delete modal
  btnCloseDelete.addEventListener('click', () => deleteModal.classList.remove('show'));
  btnCancelDelete.addEventListener('click', () => deleteModal.classList.remove('show'));
  deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) deleteModal.classList.remove('show');
  });

  btnConfirmDelete.addEventListener('click', () => {
    if (deletingInvoiceId) {
      invoices = invoices.filter((i) => i.id !== deletingInvoiceId);
      saveInvoices();
      showToast('Invoice deleted.', 'success');
      deletingInvoiceId = null;
      renderDashboard();
      renderAllInvoices();
    } else if (deletingCustomerId) {
      customers = customers.filter((c) => c.id !== deletingCustomerId);
      saveCustomers();
      renderCustomersTable();
      showToast('Customer deleted.', 'success');
      deletingCustomerId = null;
    }
    deleteModal.classList.remove('show');
  });

  // ==================== CUSTOMERS CRUD ====================
  function renderCustomersTable(filter = '') {
    loadCustomers();
    let list = [...(Array.isArray(customers) ? customers : [])];
    
    if (filter) {
      const f = filter.toLowerCase();
      list = list.filter(
        (c) => {
          if (!c) return false;
          const cName = (c.name || '').toLowerCase();
          const cAddress = (c.address || '').toLowerCase();
          const cPhone = (c.phone || '').toLowerCase();
          const cPan = (c.pan || '').toLowerCase();
          return cName.includes(f) || cAddress.includes(f) || cPhone.includes(f) || cPan.includes(f);
        }
      );
    }

    if (list.length === 0) {
      customersTableBody.innerHTML = `
        <tr class="empty-row">
          <td colspan="5">
            <div class="empty-state-mini"><p>No customers found.</p></div>
          </td>
        </tr>`;
      return;
    }

    customersTableBody.innerHTML = list
      .map(
        (c) => `
      <tr>
        <td><strong>${c.name || 'Unknown'}</strong></td>
        <td>${c.address || '—'}</td>
        <td>${c.phone || '—'}</td>
        <td>${c.pan || '—'}</td>
        <td>
          <button class="btn-icon" onclick="app.editCustomer('${c.id}')" title="Edit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon delete" onclick="app.deleteCustomer('${c.id}')" title="Delete">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </td>
      </tr>`
      )
      .join('');
  }

  function resetCustomerForm() {
    customerForm.reset();
    editingCustomerId = null;
    btnSaveCustomer.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      Add Customer`;
    customerFormTitle.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
      Add New Customer`;
  }

  function showCustomerFormPanel() {
    customerFormPanel.classList.add('open');
    btnShowCustomerForm.style.display = 'none';
  }

  function hideCustomerFormPanel() {
    customerFormPanel.classList.remove('open');
    btnShowCustomerForm.style.display = '';
    resetCustomerForm();
  }

  btnShowCustomerForm.addEventListener('click', () => {
    resetCustomerForm();
    showCustomerFormPanel();
    setTimeout(() => custNameInput.focus(), 350);
  });

  customerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const name = custNameInput.value.trim();
      if (!name) {
        showToast('Please enter customer name.', 'error');
        custNameInput.focus();
        return;
      }

      const data = {
        id: editingCustomerId || generateId(),
        name,
        address: custAddressInput.value.trim(),
        phone: custPhoneInput.value.trim(),
        pan: custPanInput.value.trim(),
      };

      if (!Array.isArray(customers)) customers = [];

      if (editingCustomerId) {
        const idx = customers.findIndex((c) => c && c.id === editingCustomerId);
        if (idx !== -1) {
          customers[idx] = data;
        } else {
          customers.push(data);
        }
        showToast('Customer updated!', 'success');
      } else {
        customers.push(data);
        showToast('Customer added!', 'success');
      }

      saveCustomers();
      hideCustomerFormPanel();
      
      // Clear search box so the new customer is visible
      customerSearchInput.value = '';
      renderCustomersTable();
    } catch (err) {
      console.error(err);
      showToast('An error occurred while saving the customer.', 'error');
    }
  });

  btnCancelCustomer.addEventListener('click', () => {
    hideCustomerFormPanel();
  });

  customerSearchInput.addEventListener('input', (e) => {
    renderCustomersTable(e.target.value.trim());
  });

  // Expose customer actions globally
  window.app.editCustomer = function (id) {
    loadCustomers();
    const c = customers.find((x) => x.id === id);
    if (!c) return showToast('Customer not found.', 'error');

    editingCustomerId = id;
    custNameInput.value = c.name;
    custAddressInput.value = c.address || '';
    custPhoneInput.value = c.phone || '';
    custPanInput.value = c.pan || '';

    btnSaveCustomer.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
      Update Customer`;
    customerFormTitle.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
      Edit Customer`;
    showCustomerFormPanel();
    setTimeout(() => custNameInput.focus(), 350);
  };

  // We'll reuse the existing delete modal, but change its behavior dynamically
  window.app.deleteCustomer = function (id) {
    deletingCustomerId = id;
    deletingInvoiceId = null;
    const modalText = deleteModal.querySelector('.modal-body-text');
    modalText.textContent = 'Are you sure you want to delete this customer? This action cannot be undone.';
    deleteModal.classList.add('show');
  };

  // ==================== AUTOCOMPLETE ON INVOICE FORM ====================
  function hideAutocomplete() {
    customerAutocomplete.classList.remove('show');
    customerAutocomplete.innerHTML = '';
    acActiveIndex = -1;
  }

  function highlightText(text, query) {
    if (!query) return text;
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(regex, '<span class="ac-highlight">$1</span>');
  }

  customerName.addEventListener('input', () => {
    const query = customerName.value.trim();
    if (query.length < 1) { hideAutocomplete(); return; }

    loadCustomers();
    const matches = customers.filter((c) =>
      c.name.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 8);

    if (matches.length === 0) {
      customerAutocomplete.innerHTML = '<div class="autocomplete-no-match">No matching customers</div>';
      customerAutocomplete.classList.add('show');
      return;
    }

    acActiveIndex = -1;
    customerAutocomplete.innerHTML = matches
      .map(
        (c, i) => `
        <div class="autocomplete-item" data-index="${i}" data-id="${c.id}">
          <div class="ac-name">${highlightText(c.name, query)}</div>
          <div class="ac-detail">${c.address || ''} ${c.phone ? '• ' + c.phone : ''} ${c.pan ? '• PAN: ' + c.pan : ''}</div>
        </div>`
      )
      .join('');
    customerAutocomplete.classList.add('show');

    // Click handler for each item
    customerAutocomplete.querySelectorAll('.autocomplete-item').forEach((item) => {
      item.addEventListener('mousedown', (e) => {
        e.preventDefault(); // prevent blur before click
        const cid = item.dataset.id;
        const c = customers.find((x) => x.id === cid);
        if (c) selectCustomer(c);
      });
    });
  });

  function selectCustomer(c) {
    customerName.value = c.name;
    customerAddress.value = c.address || '';
    customerPhone.value = c.phone || '';
    customerPan.value = c.pan || '';
    hideAutocomplete();
  }

  // Keyboard navigation
  customerName.addEventListener('keydown', (e) => {
    const items = customerAutocomplete.querySelectorAll('.autocomplete-item');
    if (!items.length || !customerAutocomplete.classList.contains('show')) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      acActiveIndex = Math.min(acActiveIndex + 1, items.length - 1);
      items.forEach((it, i) => it.classList.toggle('active', i === acActiveIndex));
      items[acActiveIndex].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      acActiveIndex = Math.max(acActiveIndex - 1, 0);
      items.forEach((it, i) => it.classList.toggle('active', i === acActiveIndex));
      items[acActiveIndex].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && acActiveIndex >= 0) {
      e.preventDefault();
      const cid = items[acActiveIndex].dataset.id;
      const c = customers.find((x) => x.id === cid);
      if (c) selectCustomer(c);
    } else if (e.key === 'Escape') {
      hideAutocomplete();
    }
  });

  customerName.addEventListener('blur', () => {
    setTimeout(hideAutocomplete, 150);
  });

  // ==================== SETTINGS ====================
  const settingsForm = $('#settings-form');
  const setCompanyName = $('#set-company-name');
  const setCompanyPan = $('#set-company-pan');
  const setCompanyAddress = $('#set-company-address');
  const setCompanyPhone = $('#set-company-phone');
  const setCompanyEmail = $('#set-company-email');

  function renderSettings() {
    setCompanyName.value = COMPANY.name || '';
    setCompanyPan.value = COMPANY.pan || '';
    setCompanyAddress.value = COMPANY.address || '';
    setCompanyPhone.value = COMPANY.phone || '';
    setCompanyEmail.value = COMPANY.email || '';
  }

  settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    COMPANY = {
      name: setCompanyName.value.trim(),
      pan: setCompanyPan.value.trim(),
      address: setCompanyAddress.value.trim(),
      phone: setCompanyPhone.value.trim(),
      email: setCompanyEmail.value.trim(),
    };
    localStorage.setItem(COMPANY_STORAGE_KEY, JSON.stringify(COMPANY));
    showToast('Company settings saved!', 'success');
  });

  // ==================== INIT ====================
  function init() {
    // Set topbar date with both AD and BS
    const todayAD = new Date().toLocaleDateString('en-GB', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const todayBSStr = adToBS(todayISO());
    const todayBSFormatted = formatBSDate(todayBSStr);
    topbarDate.innerHTML = `<span style="margin-right: 10px;">${todayAD}</span><span style="background: var(--accent-blue-glow); color: var(--accent-blue); padding: 3px 10px; border-radius: 12px; font-size: 0.78rem; font-weight: 600;">BS: ${todayBSFormatted}</span>`;

    loadInvoices();
    loadCustomers();
    renderDashboard();

    // Persist real-time updates across multiple browser tabs
    window.addEventListener('storage', (e) => {
      const keys = [STORAGE_KEY, CUSTOMERS_STORAGE_KEY, COMPANY_STORAGE_KEY];
      if (keys.includes(e.key)) {
        if (e.key === COMPANY_STORAGE_KEY) {
          try { COMPANY = JSON.parse(e.newValue) || COMPANY; } catch (err) {}
        }
        
        loadInvoices();
        loadCustomers();

        // Refresh currently active view
        const activeNav = document.querySelector('.nav-item.active');
        if (activeNav) {
          const view = activeNav.dataset.view;
          if (view === 'dashboard') renderDashboard();
          if (view === 'invoices') renderAllInvoices();
          if (view === 'customers') renderCustomersTable();
          if (view === 'profile') renderSettings();
        }
      }
    });
  }

  init();
})();
