
// Lấy tuần hiện tại
export function getCurrentISOWeek() {
  const date = new Date();
  const dayNum = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - dayNum + 3);
  const firstThursday = new Date(date.getFullYear(), 0, 4);
  const diff = date - firstThursday;
  return 1 + Math.round(diff / (7 * 24 * 60 * 60 * 1000));
};

// Hàm lấy ngày bắt đầu và ngày kết thúc của tuần ISO trong năm cụ thể
export function getStartAndEndOfISOWeek(year, week) {
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dayOfWeek = simple.getDay() || 7;

  const ISOweekStart = new Date(simple);
  ISOweekStart.setDate(simple.getDate() - (dayOfWeek - 1));

  const ISOweekEnd = new Date(ISOweekStart);
  ISOweekEnd.setDate(ISOweekStart.getDate() + 6);
  return {
    startDate: formatDate(ISOweekStart),
    endDate: formatDate(ISOweekEnd),
  };
}

// Hàm format ngày dd/mm/yyyy
export function formatDate(date) {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}
export function getFourYearsAroundCurrent() {
  const currentYear = new Date().getFullYear();
  return Array.from({ length: 4 }, (_, i) => currentYear - 1 + i);
}