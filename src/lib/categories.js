export const DEFAULT_CATEGORIES = [
  { id: "food", name: "Food & Dining", emoji: "🍔", color: "#fb923c" },
  { id: "groceries", name: "Groceries", emoji: "🛒", color: "#4ade80" },
  { id: "transport", name: "Transport", emoji: "🚗", color: "#38bdf8" },
  { id: "shopping", name: "Shopping", emoji: "🛍️", color: "#f472b6" },
  { id: "entertainment", name: "Entertainment", emoji: "🎬", color: "#a78bfa" },
  { id: "bills", name: "Bills & Utilities", emoji: "💡", color: "#facc15" },
  { id: "health", name: "Health", emoji: "💊", color: "#f87171" },
  { id: "housing", name: "Rent & Housing", emoji: "🏠", color: "#60a5fa" },
  { id: "travel", name: "Travel", emoji: "✈️", color: "#2dd4bf" },
  { id: "education", name: "Education", emoji: "📚", color: "#fb7185" },
  { id: "personal", name: "Personal Care", emoji: "💅", color: "#e879f9" },
  { id: "other", name: "Other", emoji: "📦", color: "#94a3b8" },
];

export const CATEGORY_COLOR_SWATCHES = [
  "#fb923c", "#4ade80", "#38bdf8", "#f472b6", "#a78bfa", "#facc15",
  "#f87171", "#60a5fa", "#2dd4bf", "#fb7185", "#e879f9", "#94a3b8",
  "#7c4dff", "#22d3ee", "#eab308",
];

export const EMOJI_PICKS = [
  "🍔", "🛒", "🚗", "🛍️", "🎬", "💡", "💊", "🏠", "✈️", "📚", "💅", "📦",
  "☕", "🍕", "🎮", "🐾", "🎁", "📱", "💰", "🧾", "🏋️", "🚕", "🛠️", "🎵",
];

// Subtle tint + border + text in the category's own color, instead of a solid fill.
// Used for category chips and icon badges throughout the app.
export function chipTint(color, { selected = true } = {}) {
  if (!selected) return {};
  return {
    backgroundColor: `${color}14`,
    borderColor: `${color}40`,
    color,
  };
}

export function makeCategoryId(name) {
  const base = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${base || "category"}-${Date.now().toString(36).slice(-4)}`;
}
