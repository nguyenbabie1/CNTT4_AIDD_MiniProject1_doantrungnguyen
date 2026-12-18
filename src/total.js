// Lệnh total [YYYY-MM]: tổng hợp chi tiêu theo từng danh mục so với hạn mức tháng.
const { readData } = require('./store');
const { today } = require('./dates');
const { formatNumber, formatMoney, isMonth } = require('./format');

function roundPercent(spent, limit) {
  if (limit <= 0) return 0;
  return Math.floor((spent * 200 + limit) / (2 * limit));
}

function totalCommand(args) {
  const month = args[0] === undefined ? today().slice(0, 7) : String(args[0]).trim();
  if (!isMonth(month)) {
    return { code: 1, errors: [`Tháng không hợp lệ: ${month}`] };
  }

  const categories = readData('categories');
  const transactions = readData('transactions');
  const spentByCat = new Map();

  for (const tx of transactions) {
    if (!tx.date.startsWith(month + '-')) continue;
    spentByCat.set(tx.category, (spentByCat.get(tx.category) || 0) + tx.amount);
  }

  let total = 0;
  const lines = categories.map(cat => {
    const spent = spentByCat.get(cat.code) || 0;
    total += spent;
    const pct = roundPercent(spent, cat.limit);
    const over = spent > cat.limit ? ' vượt hạn mức' : '';
    return `${cat.name}: ${formatNumber(spent)} / ${formatMoney(cat.limit)} (${pct}%)${over}`;
  });
  lines.push(`Tổng: ${formatMoney(total)}`);
  return { code: 0, lines };
}

module.exports = { totalCommand };
