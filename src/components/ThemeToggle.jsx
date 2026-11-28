import { Sun, Monitor, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "system", label: "System", icon: Monitor },
  { value: "dark", label: "Dark", icon: Moon },
];

export default function ThemeToggle({ className = "" }) {
  const { theme, setTheme } = useTheme();

  return (
    <div className={`grid grid-cols-3 gap-2 ${className}`} role="group" aria-label="Theme">
      {OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const active = theme === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => setTheme(opt.value)}
            aria-pressed={active}
            className={`flex flex-col items-center gap-1.5 rounded-xl border py-3 text-xs font-semibold transition-colors ${
              active
                ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink"
                : "border-transparent bg-surface-muted text-ink-soft dark:bg-key-dark"
            }`}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
