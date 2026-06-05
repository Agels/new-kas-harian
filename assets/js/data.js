const transactions = [
  { id: 1, date: '2026-06-01', type: 'income', category: 'Penjualan', description: 'Penjualan produk harian', amount: 850000, method: 'QRIS', status: 'Selesai' },
  { id: 2, date: '2026-06-01', type: 'expense', category: 'Operasional', description: 'Pembelian bahan baku', amount: 220000, method: 'Cash', status: 'Selesai' },
  { id: 3, date: '2026-06-02', type: 'income', category: 'Jasa', description: 'Jasa desain logo', amount: 650000, method: 'Transfer Bank', status: 'Selesai' },
  { id: 4, date: '2026-06-02', type: 'expense', category: 'Transportasi', description: 'Bensin motor', amount: 50000, method: 'E-Wallet', status: 'Pending' },
  { id: 5, date: '2026-06-03', type: 'income', category: 'Bonus', description: 'Bonus penjualan bulanan', amount: 300000, method: 'Transfer Bank', status: 'Selesai' },
  { id: 6, date: '2026-06-03', type: 'expense', category: 'Makan', description: 'Makan siang tim', amount: 120000, method: 'Cash', status: 'Selesai' },
  { id: 7, date: '2026-06-04', type: 'income', category: 'Investasi', description: 'Pendapatan investasi', amount: 400000, method: 'Transfer Bank', status: 'Dibatalkan' },
  { id: 8, date: '2026-06-04', type: 'expense', category: 'Tagihan', description: 'Tagihan internet', amount: 180000, method: 'Transfer Bank', status: 'Selesai' },
  { id: 9, date: '2026-06-05', type: 'income', category: 'Penjualan', description: 'Penjualan online', amount: 980000, method: 'QRIS', status: 'Selesai' },
  { id: 10, date: '2026-06-05', type: 'expense', category: 'Belanja', description: 'Pembelian alat tulis', amount: 90000, method: 'Cash', status: 'Pending' },
  { id: 11, date: '2026-06-06', type: 'income', category: 'Jasa', description: 'Pengerjaan konten', amount: 720000, method: 'E-Wallet', status: 'Selesai' },
  { id: 12, date: '2026-06-06', type: 'expense', category: 'Gaji', description: 'Pembayaran freelance', amount: 350000, method: 'Transfer Bank', status: 'Selesai' }
];

const incomeCategories = ['Penjualan', 'Jasa', 'Investasi', 'Bonus', 'Lainnya'];
const expenseCategories = ['Operasional', 'Gaji', 'Transportasi', 'Makan', 'Belanja', 'Tagihan', 'Lainnya'];
const paymentMethods = ['Cash', 'Transfer Bank', 'QRIS', 'E-Wallet'];

const businessProfile = {
  name: 'Cashflow Harian Studio',
  owner: 'Rizky Finance',
  currency: 'IDR',
  dateFormat: 'DD/MM/YYYY',
  darkMode: false,
  notifications: true
};

function getSummary() {
  const income = transactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0);
  const expense = transactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0);
  return {
    income,
    expense,
    balance: income - expense,
    totalTransactions: transactions.length
  };
}

function getRecentTransactions(limit = 6) {
  return [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, limit);
}

function getCategorySummary() {
  const summary = {};
  transactions.forEach((item) => {
    summary[item.category] = (summary[item.category] || 0) + item.amount;
  });
  return Object.entries(summary).sort((a, b) => b[1] - a[1]);
}
