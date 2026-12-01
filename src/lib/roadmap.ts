/**
 * Moves the "today" line on the Experience roadmap to the current date, so the
 * running bars (TUM, the M.Sc.) end where they should. The HTML carries a fixed
 * value, so the chart still reads correctly without this script.
 */
export function initRoadmap() {
  const road = document.getElementById('road');
  if (!road) return;
  const d = new Date();
  const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const months = (d.getFullYear() - 2020) * 12 + d.getMonth() + (d.getDate() - 1) / daysInMonth;
  // Clamp to the axis (January 2020 to mid-2028).
  road.style.setProperty('--now', Math.min(102, Math.max(0, months)).toFixed(2));
}
