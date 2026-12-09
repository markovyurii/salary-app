export default function getMonthDateRange(year?: unknown, month?: unknown) {
  const now = new Date();
  const parsedYear = Number(year) || now.getFullYear();
  const parsedMonth = Number(month) || now.getMonth() + 1; // Серпень = 7
  const firstDay = `${parsedYear}-${String(parsedMonth).padStart(2, '0')}-01`;
  const lastDayDate = new Date(parsedYear, parsedMonth, 0).getDate();
  const lastDay = `${parsedYear}-${String(parsedMonth).padStart(2, '0')}-${lastDayDate}`;
  return { firstDay, lastDay };
}
