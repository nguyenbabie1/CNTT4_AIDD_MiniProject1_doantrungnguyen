// Lệnh remain [mã danh mục]: ước tính mức chi mỗi ngày còn lại đến hết tháng hiện tại.
const { readData } = require('./store');
const { today } = require('./dates');
const { formatMoney, formatMonth, formatDayMonth, daysLeftInMonth, normalizeCode } = require('./format');

function formatRemainLine(label, spent, limit, daysLeft) {
  const diff = limit - spent;
  if (diff < 0) {
    return `${label}: đã vượt ${formatMoney(-diff)}`;
  }
  const perDay = Math.floor(diff / daysLeft / 1000) * 1000;
  return `${label}: còn ${formatMoney(diff)} (~${formatMoney(perDay)}/ngày)`;
}

function remainCommand(args) {
  const now = today();
  const month = now.slice(0, 7);
  const daysLeft = daysLeftInMonth(now);
  const categories = readData('categories');
  const transactions = readData('transactions');

  const spentByCat = new Map();
  for (const tx of transactions) {
    if (!tx.date.startsWith(month + '-')) continue;
    spentByCat.set(tx.category, (spentByCat.get(tx.category) || 0) + tx.amount);
  }

  const header = `Tháng ${formatMonth(month)} (còn ${daysLeft} ngày từ ${formatDayMonth(now)}):`;

  if (args && args.length > 0 && String(args[0]).trim() !== '') {
    const rawCat = String(args[0]).trim();
    const target = normalizeCode(rawCat);
    const category = categories.find(c => normalizeCode(c.code) === target);
    if (!category) {
      return { code: 1, errors: [`Không có danh mục ${rawCat}`] };
    }
    const spent = spentByCat.get(category.code) || 0;
    return {
      code: 0,
      lines: [header, formatRemainLine(category.name, spent, category.limit, daysLeft)],
    };
  }

  let totalSpent = 0;
  let totalLimit = 0;
  const lines = [header];
  for (const cat of categories) {
    const spent = spentByCat.get(cat.code) || 0;
    totalSpent += spent;
    totalLimit += cat.limit;
    lines.push(formatRemainLine(cat.name, spent, cat.limit, daysLeft));
  }
  lines.push(formatRemainLine('Tổng', totalSpent, totalLimit, daysLeft));
  return { code: 0, lines };
}

module.exports = { remainCommand };
