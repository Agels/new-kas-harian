const appState = {
  currentPage: 'dashboard',
  theme: localStorage.getItem('cashflow-theme') || 'light',
  editingTransaction: null,
  currentFilters: {
    search: '',
    type: 'all',
    status: 'all'
  },
  reportRange: {
    start: '2026-06-01',
    end: '2026-06-06'
  }
};

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

function showToast(message, type = 'info') {
  const colors = {
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    error: 'border-rose-200 bg-rose-50 text-rose-700',
    info: 'border-blue-200 bg-blue-50 text-blue-700'
  };
  const toast = document.createElement('div');
  toast.className = `rounded-2xl border px-4 py-3 text-sm shadow-soft ${colors[type] || colors.info}`;
  toast.innerHTML = `<div class="font-semibold">${message}</div><div class="text-xs opacity-80">Cashflow Harian</div>`;
  document.getElementById('toast-stack').appendChild(toast);
  setTimeout(() => toast.classList.add('opacity-0', 'translate-y-1'), 1800);
  setTimeout(() => toast.remove(), 2300);
}

function applyTheme() {
  document.documentElement.classList.toggle('dark', appState.theme === 'dark');
  document.body.classList.toggle('dark', appState.theme === 'dark');
  const themeButton = document.getElementById('theme-toggle');
  if (themeButton) {
    themeButton.textContent = appState.theme === 'dark' ? '☀️ Mode Terang' : '🌙 Mode Gelap';
  }
}

function toggleTheme() {
  appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('cashflow-theme', appState.theme);
  applyTheme();
  showToast(appState.theme === 'dark' ? 'Mode gelap aktif.' : 'Mode terang aktif.', 'success');
}

function setActiveMenu(pageId) {
  document.querySelectorAll('[data-menu-link]').forEach((button) => {
    const active = button.dataset.menuLink === pageId;
    button.classList.toggle('bg-blue-600', active);
    button.classList.toggle('text-white', active);
    button.classList.toggle('shadow-sm', active);
    button.classList.toggle('dark:bg-blue-500', active);
    button.classList.toggle('text-slate-600', !active);
    button.classList.toggle('dark:text-slate-200', !active);
    button.classList.toggle('hover:bg-slate-100', !active);
    button.classList.toggle('dark:hover:bg-slate-800', !active);
    button.classList.toggle('hover:text-slate-950', !active);
    button.classList.toggle('dark:hover:text-white', !active);
  });
}

function renderMenus() {
  const sidebar = document.getElementById('sidebar-menu');
  const mobile = document.getElementById('mobile-menu');

  if (!sidebar || !mobile) return;

  sidebar.innerHTML = menus
    .map((menu) => `
      <button
        type="button"
        data-menu-link="${menu.id}"
        class="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition duration-200 ${menu.id === appState.currentPage ? 'bg-blue-600 text-white shadow-sm dark:bg-blue-500' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white'}"
      >
        <span class="text-base">${menu.icon}</span>
        <span>${menu.label}</span>
      </button>
    `)
    .join('');

  mobile.innerHTML = menus
    .map((menu) => `
      <button
        type="button"
        data-menu-link="${menu.id}"
        class="flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-semibold transition duration-200 ${menu.id === appState.currentPage ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-200' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}"
      >
        <span class="text-base">${menu.icon}</span>
        <span>${menu.label}</span>
      </button>
    `)
    .join('');

  document.querySelectorAll('[data-menu-link]').forEach((button) => {
    button.addEventListener('click', () => loadPage(button.dataset.menuLink));
  });
}

function renderDashboard() {
  const summaryContainer = document.getElementById('dashboard-summary');
  const recentTransactions = document.getElementById('recent-transactions');
  const chartBars = document.getElementById('chart-bars');

  if (!summaryContainer || !recentTransactions || !chartBars) return;

  const summary = getSummary();
  summaryContainer.innerHTML = [
    { label: 'Pemasukan hari ini', value: formatRupiah(summary.income), accent: 'from-emerald-500 to-emerald-600' },
    { label: 'Pengeluaran hari ini', value: formatRupiah(summary.expense), accent: 'from-rose-500 to-rose-600' },
    { label: 'Saldo bersih', value: formatRupiah(summary.balance), accent: 'from-blue-500 to-indigo-600' },
    { label: 'Jumlah transaksi', value: `${summary.totalTransactions} transaksi`, accent: 'from-slate-700 to-slate-900' }
  ].map((item) => `
    <article class="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <p class="text-sm font-semibold text-slate-500">${item.label}</p>
      <div class="mt-4 rounded-3xl bg-gradient-to-br ${item.accent} p-4 text-white shadow-soft">
        <p class="text-2xl font-bold">${item.value}</p>
      </div>
    </article>
  `).join('');

  recentTransactions.innerHTML = getRecentTransactions(5).map((item) => `
    <tr class="border-t border-slate-100 hover:bg-slate-50/80">
      <td class="px-4 py-4 text-sm text-slate-700">${item.date}</td>
      <td class="px-4 py-4 text-sm text-slate-700">${item.category}</td>
      <td class="px-4 py-4 text-sm text-slate-700">${item.description}</td>
      <td class="px-4 py-4 text-sm"><span class="rounded-full ${item.type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'} px-3 py-1 text-xs font-semibold">${item.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</span></td>
      <td class="px-4 py-4 text-sm font-semibold text-slate-900">${formatRupiah(item.amount)}</td>
    </tr>
  `).join('');

  chartBars.innerHTML = [42, 58, 66, 52, 76, 64, 88].map((height, index) => `
    <div class="flex flex-1 flex-col items-center justify-end gap-2">
      <div class="chart-bar w-full" style="height:${height}px"></div>
      <span class="text-xs text-slate-400">D${index + 1}</span>
    </div>
  `).join('');
}

function renderCategoryCards() {
  const incomeGrid = document.getElementById('income-category-grid');
  const expenseGrid = document.getElementById('expense-category-grid');
  if (!incomeGrid || !expenseGrid) return;

  incomeGrid.innerHTML = incomeCategories.map((item) => `
    <article class="rounded-3xl border border-emerald-100 bg-emerald-50 p-4 shadow-sm">
      <p class="text-xs uppercase tracking-[0.2em] text-emerald-700">Pemasukan</p>
      <h4 class="mt-2 text-lg font-semibold text-slate-950">${item}</h4>
      <p class="mt-1 text-sm text-slate-500">Kategori dummy untuk dashboard cashflow.</p>
    </article>
  `).join('');

  expenseGrid.innerHTML = expenseCategories.map((item) => `
    <article class="rounded-3xl border border-rose-100 bg-rose-50 p-4 shadow-sm">
      <p class="text-xs uppercase tracking-[0.2em] text-rose-700">Pengeluaran</p>
      <h4 class="mt-2 text-lg font-semibold text-slate-950">${item}</h4>
      <p class="mt-1 text-sm text-slate-500">Kategori dummy untuk kontrol pengeluaran.</p>
    </article>
  `).join('');
}

function renderPageScripts(pageId) {
  if (pageId === 'dashboard') {
    renderDashboard();
    return;
  }

  if (pageId === 'kategori') {
    renderCategoryCards();
    return;
  }

  if (pageId === 'transaksi') {
    const searchInput = document.getElementById('transaction-search');
    const typeFilter = document.getElementById('type-filter');
    const statusFilter = document.getElementById('status-filter');

    const applyFilters = () => {
      appState.currentFilters.search = searchInput?.value.toLowerCase() || '';
      appState.currentFilters.type = typeFilter?.value || 'all';
      appState.currentFilters.status = statusFilter?.value || 'all';
      renderTransactionTable();
    };

    searchInput?.addEventListener('input', applyFilters);
    typeFilter?.addEventListener('change', applyFilters);
    statusFilter?.addEventListener('change', applyFilters);
    renderTransactionTable();
    return;
  }

  if (pageId === 'tambah') {
    const typeSelect = document.getElementById('transaction-type');
    const categorySelect = document.getElementById('transaction-category');
    const form = document.getElementById('transaction-form');
    const modeLabel = document.getElementById('transaction-mode-label');

    function populateCategoryOptions(type = 'income') {
      const categories = type === 'expense' ? expenseCategories : incomeCategories;
      categorySelect.innerHTML = categories.map((item) => `<option value="${item}" ${item === categories[0] ? 'selected' : ''}>${item}</option>`).join('');
      return categories;
    }

    function fillEditForm(item) {
      if (!item) return;
      form.date.value = item.date || '2026-06-07';
      form.type.value = item.type || 'income';
      const categories = populateCategoryOptions(form.type.value);
      form.category.value = categories.includes(item.category) ? item.category : categories[0];
      form.description.value = item.description || '';
      form.amount.value = item.amount || '';
      form.method.value = item.method || 'Cash';
      form.notes.value = item.notes || '';
      if (modeLabel) modeLabel.textContent = 'Edit transaksi';
    }

    typeSelect?.addEventListener('change', (event) => populateCategoryOptions(event.target.value));
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      if (appState.editingTransaction) {
        const index = transactions.findIndex((item) => item.id === appState.editingTransaction.id);
        if (index >= 0) {
          transactions[index] = {
            ...transactions[index],
            date: form.date.value,
            type: form.type.value,
            category: form.category.value,
            description: form.description.value,
            amount: Number(form.amount.value) || 0,
            method: form.method.value,
            status: transactions[index].status,
            notes: form.notes.value
          };
        }
        showToast('Perubahan transaksi berhasil disimpan.', 'success');
        appState.editingTransaction = null;
      } else {
        transactions.unshift({
          id: Date.now(),
          date: form.date.value,
          type: form.type.value,
          category: form.category.value,
          description: form.description.value,
          amount: Number(form.amount.value) || 0,
          method: form.method.value,
          status: 'Pending',
          notes: form.notes.value
        });
        showToast('Transaksi dummy berhasil disimpan.', 'success');
      }
      form.reset();
      populateCategoryOptions('income');
      if (modeLabel) modeLabel.textContent = 'Tambah transaksi baru';
    });
    document.getElementById('reset-form')?.addEventListener('click', () => {
      appState.editingTransaction = null;
      form.reset();
      populateCategoryOptions('income');
      if (modeLabel) modeLabel.textContent = 'Tambah transaksi baru';
    });
    if (appState.editingTransaction) {
      fillEditForm(appState.editingTransaction);
    } else {
      populateCategoryOptions(typeSelect?.value || 'income');
    }
    return;
  }

  if (pageId === 'laporan') {
    const start = document.getElementById('report-start');
    const end = document.getElementById('report-end');
    const exportPdf = document.getElementById('export-pdf');
    const exportExcel = document.getElementById('export-excel');

    function refreshReport() {
      appState.reportRange.start = start.value || '2026-06-01';
      appState.reportRange.end = end.value || '2026-06-06';
      renderReport();
    }

    start?.addEventListener('change', refreshReport);
    end?.addEventListener('change', refreshReport);
    exportPdf?.addEventListener('click', () => showToast('Export PDF dummy siap.', 'info'));
    exportExcel?.addEventListener('click', () => showToast('Export Excel dummy siap.', 'success'));
    refreshReport();
    return;
  }

  if (pageId === 'pengaturan') {
    const profile = businessProfile;
    const darkModeToggle = document.getElementById('dark-mode');
    document.getElementById('business-name').value = profile.name;
    document.getElementById('owner-name').value = profile.owner;
    document.getElementById('currency').value = profile.currency;
    document.getElementById('date-format').value = profile.dateFormat;
    darkModeToggle.checked = appState.theme === 'dark';
    document.getElementById('notifications').checked = profile.notifications;
    darkModeToggle?.addEventListener('change', (event) => {
      appState.theme = event.target.checked ? 'dark' : 'light';
      localStorage.setItem('cashflow-theme', appState.theme);
      applyTheme();
    });
    document.getElementById('save-settings')?.addEventListener('click', () => showToast('Pengaturan berhasil disimpan (dummy).', 'success'));
    return;
  }

  if (pageId === 'kategori') {
    document.getElementById('add-category')?.addEventListener('click', () => showToast('Kategori baru berhasil ditambahkan (dummy).', 'success'));
  }

  if (pageId === 'dashboard') {
    document.getElementById('quick-add')?.addEventListener('click', () => loadPage('tambah'));
    document.getElementById('quick-report')?.addEventListener('click', () => loadPage('laporan'));
  }
}

function renderTransactionTable() {
  const tableBody = document.getElementById('transaction-table-body');
  if (!tableBody) return;

  const filtered = transactions.filter((item) => {
    const search = appState.currentFilters.search;
    const matchesSearch = !search || [item.description, item.category, item.method, item.status].join(' ').toLowerCase().includes(search);
    const matchesType = appState.currentFilters.type === 'all' || item.type === appState.currentFilters.type;
    const matchesStatus = appState.currentFilters.status === 'all' || item.status === appState.currentFilters.status;
    return matchesSearch && matchesType && matchesStatus;
  });

  tableBody.innerHTML = filtered.length
    ? filtered.map((item) => `
        <tr class="border-t border-slate-100 hover:bg-slate-50/80 dark:border-slate-800 dark:hover:bg-slate-800/70">
          <td class="px-4 py-4 text-sm text-slate-700 dark:text-slate-200">${item.date}</td>
          <td class="px-4 py-4 text-sm text-slate-700 dark:text-slate-200">${item.category}</td>
          <td class="px-4 py-4 text-sm text-slate-700 dark:text-slate-200">${item.description}</td>
          <td class="px-4 py-4 text-sm"><span class="rounded-full ${item.type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'} px-3 py-1 text-xs font-semibold">${item.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</span></td>
          <td class="px-4 py-4 text-sm font-semibold text-slate-900 dark:text-slate-100">${formatRupiah(item.amount)}</td>
          <td class="px-4 py-4 text-sm text-slate-700 dark:text-slate-200">${item.status}</td>
          <td class="px-4 py-4 text-sm"><button data-edit-transaction="${item.id}" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700">Edit</button></td>
        </tr>
      `).join('')
    : '<tr><td colspan="7" class="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-300">Tidak ada transaksi yang cocok dengan filter.</td></tr>';

  tableBody.querySelectorAll('[data-edit-transaction]').forEach((button) => {
    button.addEventListener('click', () => {
      appState.editingTransaction = transactions.find((item) => item.id === Number(button.dataset.editTransaction));
      loadPage('tambah');
    });
  });
}

function renderReport() {
  const reportBody = document.getElementById('report-table-body');
  const summaryIncome = document.getElementById('summary-income');
  const summaryExpense = document.getElementById('summary-expense');
  const summaryBalance = document.getElementById('summary-balance');
  const summaryCount = document.getElementById('summary-count');

  if (!reportBody || !summaryIncome || !summaryExpense || !summaryBalance || !summaryCount) return;

  const filtered = transactions.filter((item) => item.date >= appState.reportRange.start && item.date <= appState.reportRange.end);
  const income = filtered.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0);
  const expense = filtered.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0);

  summaryIncome.textContent = formatRupiah(income);
  summaryExpense.textContent = formatRupiah(expense);
  summaryBalance.textContent = formatRupiah(income - expense);
  summaryCount.textContent = `${filtered.length} transaksi`;

  reportBody.innerHTML = filtered.map((item) => `
    <tr class="border-t border-slate-100 hover:bg-slate-50/80">
      <td class="px-4 py-4 text-sm text-slate-700">${item.date}</td>
      <td class="px-4 py-4 text-sm text-slate-700">${item.category}</td>
      <td class="px-4 py-4 text-sm text-slate-700">${item.description}</td>
      <td class="px-4 py-4 text-sm font-semibold ${item.type === 'income' ? 'text-emerald-700' : 'text-rose-700'}">${item.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</td>
      <td class="px-4 py-4 text-sm font-semibold text-slate-900">${formatRupiah(item.amount)}</td>
    </tr>
  `).join('');
}

function loadPage(pageId) {
  appState.currentPage = pageId;
  const menuItem = menus.find((item) => item.id === pageId) || menus[0];
  const appRoot = document.getElementById('app');
  if (!appRoot) return;

  appRoot.innerHTML = '<div class="rounded-3xl border border-slate-200 bg-white p-8 text-sm text-slate-500 shadow-sm">Memuat halaman...</div>';
  setActiveMenu(pageId);

  fetch(menuItem.page)
    .then((response) => {
      if (!response.ok) throw new Error('Halaman tidak ditemukan');
      return response.text();
    })
    .then((html) => {
      appRoot.innerHTML = html;
      renderPageScripts(pageId);
    })
    .catch((error) => {
      appRoot.innerHTML = `<div class="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 shadow-sm">${error.message}</div>`;
      showToast('Gagal memuat halaman.', 'error');
    });
}

async function loadComponents() {
  applyTheme();
  const [sidebarHtml, topbarHtml, mobileHtml] = await Promise.all([
    fetch('components/sidebar.html').then((response) => response.text()),
    fetch('components/topbar.html').then((response) => response.text()),
    fetch('components/mobile-menu.html').then((response) => response.text())
  ]);

  document.getElementById('sidebar-container').innerHTML = sidebarHtml;
  document.getElementById('topbar-container').innerHTML = topbarHtml;
  document.getElementById('mobile-container').innerHTML = mobileHtml;

  document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);
  renderMenus();
  loadPage('dashboard');
}

window.addEventListener('DOMContentLoaded', () => {
  loadComponents();
});
