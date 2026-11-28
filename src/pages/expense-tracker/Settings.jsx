import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronRight, Download, X } from "lucide-react";
import { useExpenses } from "./context/ExpenseContext";
import { COUNTRIES } from "../../lib/currencies";
import { toISODate } from "../../lib/dates";
import { expensesToCsv, downloadCsv } from "../../lib/csv";
import { chipTint } from "../../lib/categories";
import ThemeToggle from "../../components/ThemeToggle";
import Modal from "./components/Modal";
import CategoryEditorForm from "./components/CategoryEditorForm";

const EXPORT_RANGES = ["This month", "Last month", "This year", "All time"];

function getExportRange(label) {
  const now = new Date();
  if (label === "This month") {
    return { start: toISODate(new Date(now.getFullYear(), now.getMonth(), 1)), end: toISODate(now) };
  }
  if (label === "Last month") {
    return {
      start: toISODate(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
      end: toISODate(new Date(now.getFullYear(), now.getMonth(), 0)),
    };
  }
  if (label === "This year") {
    return { start: toISODate(new Date(now.getFullYear(), 0, 1)), end: toISODate(now) };
  }
  return { start: "0000-01-01", end: "9999-12-31" };
}

function SectionLabel({ children }) {
  return <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-ink-soft">{children}</p>;
}

function Row({ children, onClick, last }) {
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      onClick={onClick}
      className={`flex w-full items-center gap-3 px-1 py-3 text-left ${!last ? "border-b border-line dark:border-line-dark" : ""}`}
    >
      {children}
    </Comp>
  );
}

// Expanding chevron used on rows that open an inline panel on desktop.
function ExpandIcon({ open }) {
  const Icon = open ? ChevronDown : ChevronRight;
  return <Icon className="h-4 w-4 text-ink-soft" strokeWidth={2} />;
}

// Wraps a picker's body: shown inline (no backdrop) on desktop, in a bottom-sheet
// Modal on mobile. Keeps both renderings backed by the same state/handlers.
function InlineOrModal({ open, title, onClose, children }) {
  if (!open) return null;
  return (
    <>
      <div className="hidden rounded-2xl border border-line bg-surface-muted/40 p-4 dark:border-line-dark dark:bg-key-dark/30 lg:mt-2 lg:block">
        {children}
      </div>
      <div className="lg:hidden">
        <Modal title={title} onClose={onClose}>
          {children}
        </Modal>
      </div>
    </>
  );
}

function CurrencyPicker({ query, onQueryChange, options, selectedCode, onSelect }) {
  return (
    <>
      <input
        autoFocus
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Search country or currency"
        className="mb-3 w-full rounded-xl bg-white dark:bg-black px-4 py-2.5 text-sm text-ink dark:text-white outline-none placeholder:text-ink-soft lg:bg-surface-muted lg:dark:bg-key-dark"
      />
      <div className="max-h-80 space-y-0.5 overflow-y-auto no-scrollbar">
        {options.map((c) => (
          <button
            key={c.code}
            onClick={() => onSelect(c)}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm ${
              selectedCode === c.code ? "bg-white dark:bg-black lg:bg-surface-muted lg:dark:bg-key-dark" : ""
            }`}
          >
            <span className="text-ink dark:text-white">{c.country}</span>
            <span className="text-ink-soft">
              {c.currency} ({c.symbol})
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

function BudgetForm({ settings, updateSettings, onDone }) {
  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs font-semibold text-ink-soft">Amount</label>
        <input
          type="number"
          inputMode="decimal"
          value={settings.budgetAmount || ""}
          onChange={(e) => updateSettings({ budgetAmount: Number(e.target.value) || 0 })}
          placeholder="0"
          className="mt-1 w-full rounded-xl bg-white dark:bg-black px-4 py-2.5 text-sm text-ink dark:text-white outline-none lg:bg-surface-muted lg:dark:bg-key-dark"
        />
      </div>
      <div>
        <label className="text-xs font-semibold text-ink-soft">Cycle start day</label>
        <input
          type="number"
          min={1}
          max={28}
          value={settings.budgetStartDay || 1}
          onChange={(e) => updateSettings({ budgetStartDay: Number(e.target.value) || 1 })}
          className="mt-1 w-full rounded-xl bg-white dark:bg-black px-4 py-2.5 text-sm text-ink dark:text-white outline-none lg:bg-surface-muted lg:dark:bg-key-dark"
        />
      </div>
      <button
        onClick={onDone}
        className="w-full rounded-xl bg-ink py-3 text-sm font-semibold text-white dark:bg-white dark:text-ink"
      >
        Done
      </button>
    </div>
  );
}

function ExportForm({ exportRange, setExportRange, onExport }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap gap-2">
        {EXPORT_RANGES.map((r) => (
          <button
            key={r}
            onClick={() => setExportRange(r)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              exportRange === r ? "bg-ink text-white dark:bg-white dark:text-ink" : "bg-white dark:bg-black lg:bg-surface-muted lg:dark:bg-key-dark text-ink-soft"
            }`}
          >
            {r}
          </button>
        ))}
      </div>
      <button
        onClick={onExport}
        className="flex w-full items-center justify-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-xs font-semibold text-ink hover:bg-surface-muted dark:border-line-dark dark:text-white dark:hover:bg-key-dark sm:w-auto sm:py-1.5"
      >
        <Download className="h-3.5 w-3.5" strokeWidth={2} />
        Download CSV
      </button>
    </div>
  );
}

export default function Settings() {
  const {
    settings,
    categories,
    expenses,
    updateSettings,
    addCategory,
    updateCategory,
    deleteCategory,
    categoryById,
    resetAll,
  } = useExpenses();

  const [showCurrency, setShowCurrency] = useState(false);
  const [currencyQuery, setCurrencyQuery] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [addingCategory, setAddingCategory] = useState(false);
  const [showBudget, setShowBudget] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [exportRange, setExportRange] = useState("This month");
  const [confirmReset, setConfirmReset] = useState(false);

  const currentCountry = COUNTRIES.find((c) => c.code === settings.countryCode) || COUNTRIES[0];
  const showCategoryForm = addingCategory || Boolean(editingCategory);

  const filteredCountries = useMemo(() => {
    const q = currencyQuery.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) => c.country.toLowerCase().includes(q) || c.currency.toLowerCase().includes(q)
    );
  }, [currencyQuery]);

  function handleExport() {
    const { start, end } = getExportRange(exportRange);
    const rows = expenses.filter((e) => e.date >= start && e.date <= end);
    const csv = expensesToCsv(rows, categoryById);
    downloadCsv(`rupya-expenses-${exportRange.replace(/\s+/g, "-").toLowerCase()}.csv`, csv);
    setShowExport(false);
  }

  function closeCategoryForm() {
    setAddingCategory(false);
    setEditingCategory(null);
  }

  function saveCategoryForm(cat) {
    if (editingCategory) updateCategory(editingCategory.id, cat);
    else addCategory(cat);
    closeCategoryForm();
  }

  return (
    <div className="space-y-7 px-5 py-5 lg:px-0">
      <section>
        <SectionLabel>Profile</SectionLabel>
        <input
          value={settings.name}
          onChange={(e) => updateSettings({ name: e.target.value })}
          placeholder="Your name"
          className="w-full rounded-xl bg-surface-muted dark:bg-key-dark px-4 py-2.5 text-sm text-ink dark:text-white outline-none placeholder:text-ink-soft"
        />
      </section>

      <section>
        <SectionLabel>Currency</SectionLabel>
        <Row onClick={() => setShowCurrency((v) => !v)} last>
          <span className="flex-1 text-sm text-ink dark:text-white">Currency</span>
          <span className="text-sm text-ink-soft">
            {currentCountry.currency} ({currentCountry.symbol})
          </span>
          <ExpandIcon open={showCurrency} />
        </Row>
        <InlineOrModal open={showCurrency} title="Choose currency" onClose={() => setShowCurrency(false)}>
          <CurrencyPicker
            query={currencyQuery}
            onQueryChange={setCurrencyQuery}
            options={filteredCountries}
            selectedCode={settings.countryCode}
            onSelect={(c) => {
              updateSettings({ countryCode: c.code, currency: c.currency, locale: c.locale });
              setShowCurrency(false);
            }}
          />
        </InlineOrModal>
      </section>

      <section>
        <SectionLabel>Budget</SectionLabel>
        <Row onClick={() => setShowBudget((v) => !v)} last>
          <span className="flex-1 text-sm text-ink dark:text-white">Monthly budget</span>
          <span className="text-sm text-ink-soft">
            {Number(settings.budgetAmount) > 0
              ? `${currentCountry.symbol}${settings.budgetAmount}`
              : "Not set"}
          </span>
          <ExpandIcon open={showBudget} />
        </Row>
        <InlineOrModal open={showBudget} title="Monthly budget" onClose={() => setShowBudget(false)}>
          <BudgetForm settings={settings} updateSettings={updateSettings} onDone={() => setShowBudget(false)} />
        </InlineOrModal>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between px-1">
          <SectionLabel>Categories</SectionLabel>
          <button onClick={() => setAddingCategory(true)} className="pb-2 text-xs font-semibold text-ink-soft">
            + Add
          </button>
        </div>
        <div>
          {categories.map((c, i) => (
            <Row key={c.id} last={i === categories.length - 1}>
              <span className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg border text-sm" style={chipTint(c.color)}>
                {c.emoji}
              </span>
              <span className="flex-1 truncate text-sm text-ink dark:text-white">{c.name}</span>
              <button onClick={() => setEditingCategory(c)} className="text-xs font-semibold text-ink-soft">
                Edit
              </button>
              <button onClick={() => deleteCategory(c.id)} className="grid h-7 w-7 place-items-center rounded-full text-red-500 hover:bg-red-500/10">
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </Row>
          ))}
        </div>
        <InlineOrModal
          open={showCategoryForm}
          title={editingCategory ? "Edit category" : "Add category"}
          onClose={closeCategoryForm}
        >
          <CategoryEditorForm initial={editingCategory || undefined} onCancel={closeCategoryForm} onSave={saveCategoryForm} />
        </InlineOrModal>
      </section>

      <section>
        <SectionLabel>Appearance</SectionLabel>
        <ThemeToggle />
      </section>

      <section>
        <SectionLabel>Data</SectionLabel>
        <Link
          to="/app/sync"
          className="flex w-full items-center gap-3 border-b border-line px-1 py-3 text-left dark:border-line-dark"
        >
          <span className="flex-1 text-sm text-ink dark:text-white">Sync devices</span>
          <ChevronRight className="h-4 w-4 text-ink-soft" strokeWidth={2} />
        </Link>
        <Row onClick={() => setShowExport((v) => !v)}>
          <span className="flex-1 text-sm text-ink dark:text-white">Export CSV</span>
          <ExpandIcon open={showExport} />
        </Row>
        <InlineOrModal open={showExport} title="Export CSV" onClose={() => setShowExport(false)}>
          <ExportForm exportRange={exportRange} setExportRange={setExportRange} onExport={handleExport} />
        </InlineOrModal>

        {!confirmReset ? (
          <Row onClick={() => setConfirmReset(true)} last>
            <span className="flex-1 text-sm text-red-500">Reset all data</span>
          </Row>
        ) : (
          <div className="py-3">
            <p className="text-xs text-ink-soft">
              This deletes every expense, category and setting on this device. This can't be undone.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => setConfirmReset(false)}
                className="flex-1 rounded-lg bg-surface-muted dark:bg-key-dark py-2 text-xs font-semibold text-ink dark:text-white"
              >
                Cancel
              </button>
              <button onClick={resetAll} className="flex-1 rounded-lg bg-red-500 py-2 text-xs font-semibold text-white">
                Yes, reset
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
