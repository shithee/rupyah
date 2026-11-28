function escapeCsvField(value) {
  const str = String(value ?? "");
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function expensesToCsv(expenses, categoryById) {
  const header = ["Date", "Category", "Note", "Type", "Amount"];
  const rows = expenses.map((e) => {
    const category = categoryById(e.categoryId);
    return [
      e.date,
      category ? category.name : "Uncategorized",
      e.note || "",
      e.amount < 0 ? "Credit" : "Expense",
      Math.abs(e.amount).toFixed(2),
    ];
  });
  return [header, ...rows]
    .map((row) => row.map(escapeCsvField).join(","))
    .join("\n");
}

export function downloadCsv(filename, csvContent) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
