// Lệnh list [YYYY-MM]: liệt kê các khoản chi của một tháng theo thứ tự ngày, cùng ngày theo mã.
const { readData } = require('./store');
const { today } = require('./dates');
const { formatMoney, isMonth, formatMonth, formatDayMonth } = require('./format');

function listCommand(args) {
  const month = args[0] === undefined ? today().slice(0, 7) : String(args[0]).trim();
  if (!isMonth(month)) {
    return { code: 1, errors: [`Tháng không hợp lệ: ${month}`] };
  }

  const categories = readData('categories');
  const categoryMap = new Map(categories.map(c => [c.code, c.name]));
  const transactions = readData('transactions');

  const items = transactions
    .filter(tx => tx.date.startsWith(month + '-'))
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      return a.code < b.code ? -1 : a.code > b.code ? 1 : 0;
    });

  if (items.length === 0) {
    return { code: 0, lines: [`Tháng ${formatMonth(month)} chưa có khoản chi nào`] };
  }

  let total = 0;
  const lines = items.map(tx => {
    total += tx.amount;
    const catName = categoryMap.get(tx.category) || tx.category;
    const note = tx.note ? tx.note : '-';
    return `${tx.code} | ${formatDayMonth(tx.date)} | ${catName} | ${formatMoney(tx.amount)} | ${note}`;
  });
  lines.push(`Tổng: ${formatMoney(total)} (${items.length} khoản)`);
  return { code: 0, lines };
}

module.exports = { listCommand };
