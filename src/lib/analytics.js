export function filterByDateRange(expenses, startISO, endISO) {
  return expenses.filter((e) => e.date >= startISO && e.date <= endISO);
}

export function sumAmount(expenses) {
  return expenses.reduce((total, e) => total + e.amount, 0);
}

export function sumSpendOnly(expenses) {
  return expenses.reduce((total, e) => total + (e.amount > 0 ? e.amount : 0), 0);
}

export function groupByCategory(expenses) {
  const map = new Map();
  for (const e of expenses) {
    if (e.amount <= 0) continue; // credits don't count toward category breakdown
    const key = e.categoryId || "other";
    map.set(key, (map.get(key) || 0) + e.amount);
  }
  return map;
}

export function groupByMonth(expenses, months) {
  const map = new Map();
  for (const key of months) map.set(key, 0);
  for (const e of expenses) {
    const key = e.date.slice(0, 7);
    if (map.has(key)) {
      map.set(key, map.get(key) + (e.amount > 0 ? e.amount : 0));
    }
  }
  return map;
}

export function lastNMonthKeys(n, reference = new Date()) {
  const keys = [];
  const d = new Date(reference.getFullYear(), reference.getMonth(), 1);
  for (let i = n - 1; i >= 0; i--) {
    const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
    const key = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}`;
    keys.push(key);
  }
  return keys;
}
