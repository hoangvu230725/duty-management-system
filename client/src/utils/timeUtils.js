/**
 * Format thời gian "HH:mm:ss" hoặc "HH:mm" về "HH:mm"
 * @param {string} timeString - Chuỗi thời gian từ backend
 * @returns {string} - Chuỗi thời gian dạng "HH:mm"
 */
export function formatHM(timeString) {
    if (!timeString) return "";
    return timeString.slice(0, 5);
}

/**
 * Format từ Date object về "HH:mm"
 * @param {Date} date
 * @returns {string}
 */
export function formatHMFromDate(date) {
    if (!date) return "";
    const hh = String(date.getHours()).padStart(2, "0");
    const mm = String(date.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
}
