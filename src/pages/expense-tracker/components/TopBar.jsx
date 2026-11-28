import { Link, NavLink, useLocation } from "react-router-dom";
import { Plus, PieChart, Receipt, Settings2 } from "lucide-react";
import { useExpenses } from "../context/ExpenseContext";
import { RupyaMark } from "../../../components/Logo";

const TITLES = {
  "/app": "Expenses",
  "/app/analytics": "Spending",
  "/app/settings": "Settings",
};

export default function TopBar() {
  const location = useLocation();
  const { settings } = useExpenses();
  const title = TITLES[location.pathname] || "Rupya";
  const onSettings = location.pathname === "/app/settings";

  return (
    <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-5 lg:hidden">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-wide text-ink-soft">
          {settings.name ? `Hi, ${settings.name}` : "Rupya"}
        </p>
        <h1 className="text-xl font-bold text-ink dark:text-white">{title}</h1>
      </div>
      <div className="flex items-center gap-1">
        {!onSettings && (
          <Link
            to="/app/settings"
            className="grid h-9 w-9 place-items-center rounded-full text-ink-soft hover:bg-black/5 dark:hover:bg-white/5"
            title="Settings"
          >
            <Settings2 className="h-[18px] w-[18px]" strokeWidth={2} />
          </Link>
        )}
      </div>
    </div>
  );
}

function DesktopNavLink({ to, end, icon: Icon, label }) {
  return (
    <NavLink
      to={to}
      end={end}
      title={label}
      aria-label={label}
      className={({ isActive }) =>
        `grid h-9 w-9 place-items-center rounded-full transition-colors ${
          isActive
            ? "bg-surface-muted text-ink dark:bg-key-dark dark:text-white"
            : "text-ink-soft hover:text-ink dark:hover:text-white"
        }`
      }
    >
      <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
    </NavLink>
  );
}

// Desktop-only top nav bar, shown in place of TopBar + BottomNav above the lg breakpoint.
export function DesktopNav() {
  return (
    <header className="hidden grid-cols-3 items-center border-b border-line px-8 py-3.5 dark:border-line-dark lg:grid">
      <div className="flex items-center gap-2 justify-self-start">
        <RupyaMark className="h-7 w-7 rounded-lg" />
        <span className="text-base font-bold tracking-tight text-ink dark:text-white">Rupya</span>
      </div>
      <nav className="flex items-center justify-center gap-1">
        <DesktopNavLink to="/app" end icon={Receipt} label="Expenses" />
        <DesktopNavLink to="/app/analytics" icon={PieChart} label="Spending" />
        <DesktopNavLink to="/app/add" icon={Plus} label="Add expense" />
      </nav>
      <div className="flex items-center justify-end gap-1">
        <DesktopNavLink to="/app/settings" icon={Settings2} label="Settings" />
      </div>
    </header>
  );
}
