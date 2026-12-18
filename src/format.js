// Tiện ích định dạng tiền, kiểm tra/chuyển đổi tháng ngày và chuẩn hóa mã.

function formatNumber(amount) {
  return String(Math.trunc(Number(amount))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatMoney(amount) {
  return `${formatNumber(amount)} đ`;
}

function isMonth(value) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(value));
}

function formatMonth(ym) {
  const [year, month] = String(ym).split('-');
  return `${month}/${year}`;
}

function formatDayMonth(ymd) {
  const [, month, day] = String(ymd).split('-');
  return `${day}/${month}`;
}

function daysLeftInMonth(ymd) {
  const [year, month, day] = String(ymd).split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return lastDay - day + 1;
}

function normalizeCode(value) {
  return String(value == null ? '' : value).trim().toLowerCase();
}

module.exports = {
  formatNumber,
  formatMoney,
  isMonth,
  formatMonth,
  formatDayMonth,
  daysLeftInMonth,
  normalizeCode,
};
