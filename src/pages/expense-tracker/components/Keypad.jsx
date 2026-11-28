import { Delete } from "lucide-react";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "back"];

export default function Keypad({ onKey }) {
  return (
    <div className="grid grid-cols-3 gap-2 px-5 pb-2">
      {KEYS.map((k) => (
        <button
          key={k}
          type="button"
          onClick={() => onKey(k)}
          className="flex h-14 items-center justify-center rounded-2xl bg-surface-muted dark:bg-key-dark text-xl font-medium text-ink dark:text-white active:scale-95 transition-transform"
        >
          {k === "back" ? <Delete className="h-5 w-5" strokeWidth={2} /> : k}
        </button>
      ))}
    </div>
  );
}
