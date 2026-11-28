import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { readJSON, writeJSON, removeKey } from "../../../lib/storage";
import { DEFAULT_CATEGORIES } from "../../../lib/categories";
import { DEFAULT_COUNTRY } from "../../../lib/currencies";
import { todayISO } from "../../../lib/dates";

const NS = "rupya";

const DEFAULT_SETTINGS = {
  onboarded: false,
  name: "",
  countryCode: DEFAULT_COUNTRY.code,
  currency: DEFAULT_COUNTRY.currency,
  locale: DEFAULT_COUNTRY.locale,
  budgetAmount: 0,
  budgetStartDay: 1,
};

const ExpenseContext = createContext(null);

export function ExpenseProvider({ children }) {
  const [settings, setSettings] = useState(() =>
    readJSON(`${NS}:settings`, DEFAULT_SETTINGS)
  );
  // Raw state keeps deletion tombstones ({ deleted: true, updatedAt }) so a
  // delete can propagate to a synced peer instead of just vanishing locally.
  // `categories`/`expenses` below are the tombstone-filtered views everything
  // else in the app reads; SyncContext reads the raw arrays so it can
  // broadcast and merge tombstones too.
  const [categoriesRaw, setCategoriesRaw] = useState(() =>
    readJSON(`${NS}:categories`, DEFAULT_CATEGORIES)
  );
  const [expensesRaw, setExpensesRaw] = useState(() =>
    readJSON(`${NS}:expenses`, [])
  );
  // Bumped on every local (user-initiated) change, never on a merge from a synced
  // peer — the Sync page watches this to know when to broadcast, without echoing
  // a just-received update back out and looping.
  const [localVersion, setLocalVersion] = useState(0);
  const bumpLocalVersion = useCallback(() => setLocalVersion((v) => v + 1), []);

  const categories = useMemo(() => categoriesRaw.filter((c) => !c.deleted), [categoriesRaw]);
  const expenses = useMemo(() => expensesRaw.filter((e) => !e.deleted), [expensesRaw]);

  const persistCategories = useCallback((next) => {
    setCategoriesRaw(next);
    writeJSON(`${NS}:categories`, next);
  }, []);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...(typeof patch === "function" ? patch(prev) : patch) };
      writeJSON(`${NS}:settings`, next);
      return next;
    });
  }, []);

  const completeOnboarding = useCallback((settingsPatch, chosenCategories) => {
    setSettings((prev) => {
      const next = { ...prev, ...settingsPatch, onboarded: true };
      writeJSON(`${NS}:settings`, next);
      return next;
    });
    if (chosenCategories && chosenCategories.length) {
      persistCategories(chosenCategories);
    }
  }, [persistCategories]);

  const addExpense = useCallback(
    ({ amount, categoryId, date, note, isCredit }) => {
      const magnitude = Math.abs(Number(amount) || 0);
      const signedAmount = isCredit ? -magnitude : magnitude;
      const entry = {
        id: `exp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
        amount: signedAmount,
        categoryId,
        date: date || todayISO(),
        note: note || "",
        createdAt: new Date().toISOString(),
        updatedAt: Date.now(),
      };
      setExpensesRaw((prev) => {
        const next = [entry, ...prev];
        writeJSON(`${NS}:expenses`, next);
        return next;
      });
      bumpLocalVersion();
      return entry;
    },
    [bumpLocalVersion]
  );

  const updateExpense = useCallback((id, patch) => {
    setExpensesRaw((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, ...patch, updatedAt: Date.now() } : e));
      writeJSON(`${NS}:expenses`, next);
      return next;
    });
    bumpLocalVersion();
  }, [bumpLocalVersion]);

  // Tombstones rather than removes, so the delete can propagate to a synced peer.
  const deleteExpense = useCallback((id) => {
    setExpensesRaw((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, deleted: true, updatedAt: Date.now() } : e));
      writeJSON(`${NS}:expenses`, next);
      return next;
    });
    bumpLocalVersion();
  }, [bumpLocalVersion]);

  const addCategory = useCallback((category) => {
    setCategoriesRaw((prev) => {
      const next = [...prev, { ...category, updatedAt: Date.now() }];
      writeJSON(`${NS}:categories`, next);
      return next;
    });
    bumpLocalVersion();
  }, [bumpLocalVersion]);

  const updateCategory = useCallback((id, patch) => {
    setCategoriesRaw((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, ...patch, updatedAt: Date.now() } : c));
      writeJSON(`${NS}:categories`, next);
      return next;
    });
    bumpLocalVersion();
  }, [bumpLocalVersion]);

  const deleteCategory = useCallback((id) => {
    setCategoriesRaw((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, deleted: true, updatedAt: Date.now() } : c));
      writeJSON(`${NS}:categories`, next);
      return next;
    });
    setExpensesRaw((prev) => {
      const next = prev.map((e) => (e.categoryId === id ? { ...e, categoryId: "other", updatedAt: Date.now() } : e));
      writeJSON(`${NS}:expenses`, next);
      return next;
    });
    bumpLocalVersion();
  }, [bumpLocalVersion]);

  // Merge a snapshot received from a synced peer: per id, the newer `updatedAt`
  // wins (missing timestamps count as 0, so pre-sync data never beats real edits).
  // Operates on the raw (tombstoned) arrays, so a delete on either side — being
  // just a record with `deleted: true` and a fresh `updatedAt` — propagates like
  // any other edit.
  const mergeRemote = useCallback(({ expenses: remoteExpenses, categories: remoteCategories }) => {
    if (Array.isArray(remoteExpenses)) {
      setExpensesRaw((prev) => {
        const byId = new Map(prev.map((e) => [e.id, e]));
        for (const r of remoteExpenses) {
          const local = byId.get(r.id);
          if (!local || (r.updatedAt || 0) > (local.updatedAt || 0)) byId.set(r.id, r);
        }
        const next = Array.from(byId.values());
        writeJSON(`${NS}:expenses`, next);
        return next;
      });
    }
    if (Array.isArray(remoteCategories)) {
      setCategoriesRaw((prev) => {
        const byId = new Map(prev.map((c) => [c.id, c]));
        for (const r of remoteCategories) {
          const local = byId.get(r.id);
          if (!local || (r.updatedAt || 0) > (local.updatedAt || 0)) byId.set(r.id, r);
        }
        const next = Array.from(byId.values());
        writeJSON(`${NS}:categories`, next);
        return next;
      });
    }
  }, []);

  const resetAll = useCallback(() => {
    removeKey(`${NS}:settings`);
    removeKey(`${NS}:categories`);
    removeKey(`${NS}:expenses`);
    setSettings(DEFAULT_SETTINGS);
    setCategoriesRaw(DEFAULT_CATEGORIES);
    setExpensesRaw([]);
  }, []);

  // Falls back to the raw list so a category tombstoned mid-sync still renders
  // a chip instead of crashing a lookup.
  const categoryById = useCallback(
    (id) => categoriesRaw.find((c) => c.id === id),
    [categoriesRaw]
  );

  const value = useMemo(
    () => ({
      settings,
      categories,
      expenses,
      categoriesRaw,
      expensesRaw,
      localVersion,
      updateSettings,
      completeOnboarding,
      addExpense,
      updateExpense,
      deleteExpense,
      addCategory,
      updateCategory,
      deleteCategory,
      resetAll,
      categoryById,
      mergeRemote,
    }),
    [
      settings,
      categories,
      expenses,
      categoriesRaw,
      expensesRaw,
      localVersion,
      updateSettings,
      completeOnboarding,
      addExpense,
      updateExpense,
      deleteExpense,
      addCategory,
      updateCategory,
      deleteCategory,
      resetAll,
      categoryById,
      mergeRemote,
    ]
  );

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error("useExpenses must be used within ExpenseProvider");
  return ctx;
}
