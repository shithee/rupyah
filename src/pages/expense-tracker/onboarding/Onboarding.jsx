import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { useExpenses } from "../context/ExpenseContext";
import { COUNTRIES, DEFAULT_COUNTRY } from "../../../lib/currencies";
import { DEFAULT_CATEGORIES, chipTint } from "../../../lib/categories";
import { RupyaMark } from "../../../components/Logo";
import Modal from "../components/Modal";
import CategoryEditorForm from "../components/CategoryEditorForm";

const STEPS = ["welcome", "name", "currency", "budget", "categories", "done"];

function BrandPanel() {
  return (
    <div className="relative hidden shrink-0 flex-col justify-between overflow-hidden bg-ink p-12 text-white dark:bg-[#0a0a0b] lg:flex lg:w-[40%]">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-40 blur-3xl"
        style={{ background: "radial-gradient(circle, #fb923c, #dc2626 70%, transparent 75%)" }}
      />
      <div className="flex items-center gap-2">
        <RupyaMark className="h-8 w-8 rounded-lg" />
        <span className="text-lg font-bold tracking-tight">Rupya</span>
      </div>
      <div>
        <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight">
          Know exactly
          <br />
          where it goes.
        </h2>
        <p className="mt-3 max-w-xs text-sm text-white/70">
          A fast, private expense tracker. Takes under a minute to set up, and your data never leaves this device.
        </p>
      </div>
      <p className="text-xs text-white/50">No sign-up required.</p>
    </div>
  );
}

export default function Onboarding() {
  const { completeOnboarding } = useExpenses();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [query, setQuery] = useState("");
  const [budgetAmount, setBudgetAmount] = useState("");
  const [budgetStartDay, setBudgetStartDay] = useState(1);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState(
    () => new Set(DEFAULT_CATEGORIES.map((c) => c.id))
  );
  const [customCategories, setCustomCategories] = useState([]);
  const [showAddCategory, setShowAddCategory] = useState(false);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) => c.country.toLowerCase().includes(q) || c.currency.toLowerCase().includes(q)
    );
  }, [query]);

  function next() {
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function back() {
    setStep((s) => Math.max(s - 1, 0));
  }

  function toggleCategory(id) {
    setSelectedCategoryIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function finish() {
    const chosenDefaults = DEFAULT_CATEGORIES.filter((c) => selectedCategoryIds.has(c.id));
    const finalCategories = [...chosenDefaults, ...customCategories];
    completeOnboarding(
      {
        name: name.trim(),
        countryCode: country.code,
        currency: country.currency,
        locale: country.locale,
        budgetAmount: Number(budgetAmount) || 0,
        budgetStartDay: Number(budgetStartDay) || 1,
      },
      finalCategories.length ? finalCategories : DEFAULT_CATEGORIES
    );
    navigate("/app", { replace: true });
  }

  function addCustomCategory(cat) {
    setCustomCategories((prev) => [...prev, cat]);
    setShowAddCategory(false);
  }

  const showBack = step > 0 && step < STEPS.length - 1;
  const showProgress = step > 0 && step < STEPS.length - 1;

  return (
    <>
      <BrandPanel />
      <div className="flex flex-1 flex-col overflow-y-auto px-6 py-6 lg:px-16 lg:py-14">
        <div className="mx-auto w-full lg:max-w-sm">
          {showBack && (
            <div className="mb-8 flex items-center justify-end">
              <button onClick={back} className="inline-flex items-center gap-0.5 text-sm font-medium text-ink-soft hover:text-ink dark:hover:text-white">
                <ChevronLeft className="h-4 w-4" strokeWidth={2} /> Back
              </button>
            </div>
          )}

          {showProgress && (
            <div className="mb-8 flex gap-1.5">
              {STEPS.slice(1, -1).map((s, i) => (
                <div
                  key={s}
                  className={`h-1.5 flex-1 rounded-full ${i <= step - 1 ? "bg-ink dark:bg-white" : "bg-surface-muted dark:bg-key-dark"}`}
                />
              ))}
            </div>
          )}

          {step === 0 && (
            <div className="flex flex-1 flex-col lg:block">
              <div className="flex flex-1 flex-col items-center justify-center text-center lg:block lg:text-left">
                <RupyaMark className="mb-6 h-20 w-20 rounded-[28px] lg:hidden" />
                <h1 className="text-2xl font-extrabold text-ink dark:text-white">Welcome to Rupya</h1>
                <p className="mt-3 max-w-xs text-ink-soft lg:max-w-none">
                  A fast, no-fuss way to log what you spend and see where it goes. Takes under a minute to set up.
                </p>
              </div>
              <div className="pb-2 lg:mt-8 lg:pb-0">
                <button
                  onClick={next}
                  className="w-full rounded-xl bg-ink py-3.5 text-base font-semibold text-white dark:bg-white dark:text-ink"
                >
                  Get started
                </button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-xl font-bold text-ink dark:text-white">What should we call you?</h2>
              <p className="mt-2 text-sm text-ink-soft">Just for a personal touch. Totally optional.</p>
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="mt-6 w-full rounded-xl bg-surface-muted dark:bg-key-dark px-4 py-3 text-base text-ink dark:text-white outline-none"
              />
              <div className="mt-8 flex gap-3">
                <button
                  onClick={next}
                  className="flex-1 rounded-xl bg-surface-muted dark:bg-key-dark py-3 text-sm font-semibold text-ink dark:text-white"
                >
                  Skip
                </button>
                <button
                  onClick={next}
                  className="flex-1 rounded-xl bg-ink py-3 text-sm font-semibold text-white dark:bg-white dark:text-ink"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-xl font-bold text-ink dark:text-white">Where are you based?</h2>
              <p className="mt-2 text-sm text-ink-soft">This sets your default currency. You can change it later.</p>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country or currency"
                className="mt-5 w-full rounded-xl bg-surface-muted dark:bg-key-dark px-4 py-2.5 text-sm text-ink dark:text-white outline-none"
              />
              <div className="mt-3 max-h-64 space-y-1 overflow-y-auto no-scrollbar">
                {filteredCountries.map((c) => {
                  const selected = country.code === c.code;
                  return (
                    <button
                      key={c.code}
                      onClick={() => setCountry(c)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${selected ? "bg-surface-muted dark:bg-key-dark text-ink dark:text-white" : "text-ink dark:text-white hover:bg-surface-muted dark:hover:bg-key-dark"}`}
                    >
                      <span>{c.country}</span>
                      <span className="text-ink-soft">
                        {c.currency} ({c.symbol})
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                onClick={next}
                className="mt-6 w-full rounded-xl bg-ink py-3 text-sm font-semibold text-white dark:bg-white dark:text-ink"
              >
                Continue with {country.currency}
              </button>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-xl font-bold text-ink dark:text-white">Set a monthly budget?</h2>
              <p className="mt-2 text-sm text-ink-soft">Optional — you can always add or change this later.</p>
              <label className="mt-6 block text-xs font-semibold text-ink-soft">Budget amount ({country.symbol})</label>
              <input
                type="number"
                inputMode="decimal"
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
                placeholder="e.g. 35000"
                className="mt-1 w-full rounded-xl bg-surface-muted dark:bg-key-dark px-4 py-3 text-base text-ink dark:text-white outline-none"
              />
              <label className="mt-5 block text-xs font-semibold text-ink-soft">Budget cycle starts on day</label>
              <input
                type="number"
                min={1}
                max={28}
                value={budgetStartDay}
                onChange={(e) => setBudgetStartDay(e.target.value)}
                className="mt-1 w-28 rounded-xl bg-surface-muted dark:bg-key-dark px-4 py-3 text-base text-ink dark:text-white outline-none"
              />
              <p className="mt-2 text-xs text-ink-soft">e.g. your salary day. Day 1 means a normal calendar month.</p>
              <div className="mt-8 flex gap-3">
                <button
                  onClick={next}
                  className="flex-1 rounded-xl bg-surface-muted dark:bg-key-dark py-3 text-sm font-semibold text-ink dark:text-white"
                >
                  Skip for now
                </button>
                <button
                  onClick={next}
                  className="flex-1 rounded-xl bg-ink py-3 text-sm font-semibold text-white dark:bg-white dark:text-ink"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-xl font-bold text-ink dark:text-white">Pick your categories</h2>
              <p className="mt-2 text-sm text-ink-soft">Toggle the ones you'll use. Add your own anytime.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {DEFAULT_CATEGORIES.map((c) => {
                  const active = selectedCategoryIds.has(c.id);
                  return (
                    <button
                      key={c.id}
                      onClick={() => toggleCategory(c.id)}
                      className={`flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-medium transition-colors ${active ? "" : "border-transparent bg-surface-muted dark:bg-key-dark text-ink-soft"}`}
                      style={active ? chipTint(c.color) : undefined}
                    >
                      <span>{c.emoji}</span>
                      {c.name}
                    </button>
                  );
                })}
                {customCategories.map((c) => (
                  <span
                    key={c.id}
                    className="flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-medium"
                    style={chipTint(c.color)}
                  >
                    <span>{c.emoji}</span>
                    {c.name}
                  </span>
                ))}
                <button
                  onClick={() => setShowAddCategory(true)}
                  className="flex items-center gap-1.5 rounded-full border border-dashed border-line dark:border-line-dark px-3 py-2 text-sm font-medium text-ink-soft"
                >
                  + Add custom
                </button>
              </div>

              {showAddCategory && (
                <div className="mt-5 hidden rounded-2xl border border-line bg-surface-muted/40 p-4 dark:border-line-dark dark:bg-key-dark/30 lg:block">
                  <p className="mb-3 text-sm font-semibold text-ink dark:text-white">Add category</p>
                  <CategoryEditorForm onCancel={() => setShowAddCategory(false)} onSave={addCustomCategory} />
                </div>
              )}

              <button
                onClick={next}
                className="mt-8 w-full rounded-xl bg-ink py-3 text-sm font-semibold text-white dark:bg-white dark:text-ink"
              >
                Continue
              </button>
            </div>
          )}

          {step === 5 && (
            <div className="flex flex-1 flex-col lg:block">
              <div className="flex flex-1 flex-col items-center justify-center text-center lg:block lg:text-left">
                <div className="mb-6 grid h-20 w-20 place-items-center rounded-[28px] border border-emerald-500/25 bg-emerald-500/10 text-4xl lg:h-16 lg:w-16">
                  🎉
                </div>
                <h1 className="text-2xl font-extrabold text-ink dark:text-white">You're all set{name ? `, ${name}` : ""}!</h1>
                <p className="mt-3 max-w-xs text-ink-soft lg:max-w-none">
                  Tracking in {country.currency} ({country.symbol})
                  {Number(budgetAmount) > 0 ? ` with a ${country.symbol}${budgetAmount} monthly budget.` : "."}
                </p>
              </div>
              <div className="pb-2 lg:mt-8 lg:pb-0">
                <button
                  onClick={finish}
                  className="w-full rounded-xl bg-ink py-3.5 text-base font-semibold text-white dark:bg-white dark:text-ink"
                >
                  Go to my dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showAddCategory && (
        <div className="lg:hidden">
          <Modal title="Add category" onClose={() => setShowAddCategory(false)}>
            <CategoryEditorForm onCancel={() => setShowAddCategory(false)} onSave={addCustomCategory} />
          </Modal>
        </div>
      )}
    </>
  );
}
