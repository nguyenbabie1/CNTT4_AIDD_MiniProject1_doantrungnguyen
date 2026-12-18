// Lệnh delete <mã khoản chi>: xóa một khoản chi thuộc tháng hiện tại.
const { readData, writeData } = require('./store');
const { today } = require('./dates');
const { formatMonth, normalizeCode } = require('./format');

function deleteCommand(args) {
  if (!args || args.length < 1 || !String(args[0]).trim()) {
    return {
      code: 1,
      errors: ['Cách dùng: node src/app.js delete <mã khoản chi>'],
    };
  }

  const rawCode = String(args[0]).trim();
  const target = normalizeCode(rawCode);
  const transactions = readData('transactions');
  const index = transactions.findIndex(tx => normalizeCode(tx.code) === target);

  if (index < 0) {
    return { code: 1, errors: [`Không có khoản chi ${rawCode}`] };
  }

  const item = transactions[index];
  const currentMonth = today().slice(0, 7);
  const itemMonth = item.date.slice(0, 7);

  if (itemMonth !== currentMonth) {
    return {
      code: 1,
      errors: [`Không xóa được ${item.code}: khoản chi tháng ${formatMonth(itemMonth)} đã chốt`],
    };
  }

  const nextTransactions = transactions.slice(0, index).concat(transactions.slice(index + 1));
  writeData('transactions', nextTransactions);

  return { code: 0, lines: [`Đã xóa ${item.code}`] };
}

module.exports = { deleteCommand };
