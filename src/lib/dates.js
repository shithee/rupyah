export function toISODate(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayISO() {
  return toISODate(new Date());
}

export function monthKey(isoDate) {
  return isoDate.slice(0, 7);
}

const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function formatMonthLabel(key) {
  const [y, m] = key.split("-").map(Number);
  return `${MONTH_LABELS[m - 1]} ${y}`;
}

export function formatDateLabel(isoDate) {
  const today = todayISO();
  const yesterday = toISODate(new Date(Date.now() - 86400000));
  if (isoDate === today) return "Today";
  if (isoDate === yesterday) return "Yesterday";
  const d = new Date(isoDate + "T00:00:00");
  return `${d.getDate()} ${MONTH_LABELS[d.getMonth()]} ${d.getFullYear()}`;
}

function clampStartDay(startDay, daysInMonth) {
  return Math.min(Math.max(startDay, 1), daysInMonth);
}

// Returns the [start, end] ISO date range of the budget cycle containing `reference`,
// where each cycle begins on `startDay` of the month (clamped to short months).
export function getCycleRange(startDay, reference = new Date()) {
  const ref = new Date(reference);
  const refDay = ref.getDate();
  const daysInRefMonth = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
  const effectiveStart = clampStartDay(startDay, daysInRefMonth);

  let cycleStartMonth = ref.getMonth();
  let cycleStartYear = ref.getFullYear();
  if (refDay < effectiveStart) {
    cycleStartMonth -= 1;
    if (cycleStartMonth < 0) {
      cycleStartMonth = 11;
      cycleStartYear -= 1;
    }
  }

  const daysInStartMonth = new Date(cycleStartYear, cycleStartMonth + 1, 0).getDate();
  const start = new Date(cycleStartYear, cycleStartMonth, clampStartDay(startDay, daysInStartMonth));

  let endMonth = cycleStartMonth + 1;
  let endYear = cycleStartYear;
  if (endMonth > 11) {
    endMonth = 0;
    endYear += 1;
  }
  const daysInEndMonth = new Date(endYear, endMonth + 1, 0).getDate();
  const end = new Date(endYear, endMonth, clampStartDay(startDay, daysInEndMonth));
  end.setDate(end.getDate() - 1); // inclusive end of cycle

  return { start: toISODate(start), end: toISODate(end) };
}

export function daysBetweenInclusive(startISO, endISO) {
  const start = new Date(startISO + "T00:00:00");
  const end = new Date(endISO + "T00:00:00");
  return Math.round((end - start) / 86400000) + 1;
}

// Monday-start week containing `reference`.
export function getWeekRange(reference = new Date()) {
  const ref = new Date(reference);
  const diffToMonday = (ref.getDay() + 6) % 7;
  const monday = new Date(ref);
  monday.setDate(ref.getDate() - diffToMonday);
  return { start: toISODate(monday), end: toISODate(ref) };
}

export function formatTimeLabel(isoString, locale) {
  if (!isoString) return "";
  try {
    return new Intl.DateTimeFormat(locale || "en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(isoString));
  } catch {
    return "";
  }
}
