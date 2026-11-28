import { useNavigate } from "react-router-dom";
import { formatAmount } from "../../../lib/currencies";
import { formatTimeLabel } from "../../../lib/dates";
import { chipTint } from "../../../lib/categories";
import { useExpenses } from "../context/ExpenseContext";

export default function ExpenseRow({ expense }) {
  const navigate = useNavigate();
  const { categoryById, settings } = useExpenses();
  const category = categoryById(expense.categoryId);
  const isCredit = expense.amount < 0;
  const color = category?.color || "#94a3b8";

  return (
    <button
      onClick={() => navigate(`/app/edit/${expense.id}`)}
      className="flex w-full items-center gap-3 py-3 text-left"
    >
      <div
        className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-full border text-lg"
        style={chipTint(color)}
      >
        {category?.emoji || "📦"}
      </div>
      <div className="flex-1 min-w-0">
        <p className="truncate text-sm font-semibold text-ink dark:text-white">
          {expense.note || category?.name || "Expense"}
        </p>
        <p className="truncate text-xs text-ink-soft">{category?.name || "Other"}</p>
      </div>
      <div className="flex flex-shrink-0 flex-col items-end">
        <span className={`text-sm font-semibold ${isCredit ? "text-emerald-500" : "text-ink dark:text-white"}`}>
          {isCredit ? "+" : ""}
          {formatAmount(Math.abs(expense.amount), settings.currency, settings.locale)}
        </span>
        <span className="mt-0.5 text-[11px] text-ink-soft">
          {formatTimeLabel(expense.createdAt, settings.locale)}
        </span>
      </div>
    </button>
  );
}
