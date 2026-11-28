import { useState } from "react";
import { CATEGORY_COLOR_SWATCHES, EMOJI_PICKS, chipTint, makeCategoryId } from "../../../lib/categories";

export default function CategoryEditorForm({ initial, onSave, onCancel }) {
  const [name, setName] = useState(initial?.name || "");
  const [emoji, setEmoji] = useState(initial?.emoji || EMOJI_PICKS[0]);
  const [color, setColor] = useState(initial?.color || CATEGORY_COLOR_SWATCHES[0]);

  function handleSave() {
    if (!name.trim()) return;
    onSave({
      id: initial?.id || makeCategoryId(name),
      name: name.trim(),
      emoji,
      color,
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs font-semibold text-ink-soft">Name</label>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Subscriptions"
          className="mt-1 w-full rounded-xl bg-surface-muted dark:bg-key-dark px-3 py-2.5 text-sm text-ink dark:text-white outline-none"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-ink-soft">Emoji</label>
        <div className="mt-1 grid grid-cols-8 gap-1.5">
          {EMOJI_PICKS.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setEmoji(e)}
              className={`grid h-9 w-9 place-items-center rounded-lg text-lg transition-colors ${
                emoji === e ? "bg-ink dark:bg-white" : "bg-surface-muted dark:bg-key-dark"
              }`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-ink-soft">Color</label>
        <div className="mt-1 flex flex-wrap gap-2">
          {CATEGORY_COLOR_SWATCHES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              style={{ backgroundColor: c }}
              className={`h-8 w-8 rounded-full transition-transform ${
                color === c ? "ring-2 ring-offset-2 ring-ink dark:ring-white ring-offset-white dark:ring-offset-card-dark scale-110" : ""
              }`}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-xl border text-lg"
          style={chipTint(color)}
        >
          {emoji}
        </div>
        <p className="text-sm text-ink-soft">Preview: {name || "Category name"}</p>
      </div>

      <div className="flex gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-xl bg-surface-muted dark:bg-key-dark py-2.5 text-sm font-semibold text-ink dark:text-white"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={handleSave}
          disabled={!name.trim()}
          className="flex-1 rounded-xl bg-ink py-2.5 text-sm font-semibold text-white disabled:opacity-40 dark:bg-white dark:text-ink"
        >
          Save category
        </button>
      </div>
    </div>
  );
}
