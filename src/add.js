// Lệnh add <ngày> <số tiền> <mã danh mục> [ghi chú]: ghi một khoản chi mới.
const { readData, writeData } = require('./store');
const { today, isDate, formatDate } = require('./dates');
const { formatMoney, normalizeCode } = require('./format');

function nextTransactionCode(transactions) {
  let maxNum = 0;
  for (const tx of transactions) {
    const match = /^GD(\d+)$/i.exec(String(tx.code || ''));
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return 'GD' + String(maxNum + 1).padStart(3, '0');
}

function addCommand(args) {
  if (!args || args.length < 3) {
    return {
      code: 1,
      errors: ['Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]'],
    };
  }

  const date = String(args[0]).trim();
  const amountRaw = String(args[1]).trim();
  const categoryRaw = String(args[2]).trim();
  if (!date || !amountRaw || !categoryRaw) {
    return {
      code: 1,
      errors: ['Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]'],
    };
  }

  if (!isDate(date)) {
    return { code: 1, errors: [`Ngày không hợp lệ: ${date}`] };
  }

  if (date > today()) {
    return { code: 1, errors: [`Không ghi khoản chi cho ngày sau hôm nay: ${formatDate(date)}`] };
  }

  if (!/^\d+$/.test(amountRaw) || Number(amountRaw) <= 0) {
    return { code: 1, errors: [`Số tiền không hợp lệ: ${amountRaw}`] };
  }

  const categories = readData('categories');
  const targetCat = normalizeCode(categoryRaw);
  const category = categories.find(c => normalizeCode(c.code) === targetCat);
  if (!category) {
    return { code: 1, errors: [`Không có danh mục ${categoryRaw}`] };
  }

  const amount = Number(amountRaw);
  const note = args.slice(3).join(' ');
  const transactions = readData('transactions');
  const code = nextTransactionCode(transactions);

  transactions.push({
    code,
    date,
    amount,
    category: category.code,
    note,
  });
  writeData('transactions', transactions);

  return {
    code: 0,
    lines: [`Đã thêm ${code}: ${formatDate(date)}, ${category.name}, ${formatMoney(amount)}`],
  };
}

module.exports = { addCommand };
