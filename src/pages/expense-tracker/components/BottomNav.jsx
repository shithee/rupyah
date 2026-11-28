import { NavLink } from "react-router-dom";
import { Plus, Receipt, PieChart } from "lucide-react";

const TABS = [
  { to: "/app", label: "Expenses", icon: Receipt, end: true },
  { to: "/app/analytics", label: "Spending", icon: PieChart },
];

export default function BottomNav() {
  return (
    <div className="absolute bottom-0 left-0 right-0 lg:hidden">
      <div className="relative border-t border-line dark:border-line-dark bg-white dark:bg-black px-10 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2">
        <div className="grid grid-cols-3 items-center">
          <NavTab {...TABS[0]} />
          <div className="relative flex justify-center">
            <NavLink
              to="/app/add"
              className="absolute -top-7 grid h-13 w-13 place-items-center rounded-full bg-ink text-white dark:bg-white dark:text-ink"
              style={{ height: 52, width: 52 }}
              title="Add expense"
            >
              <Plus className="h-6 w-6" strokeWidth={2.25} />
            </NavLink>
          </div>
          <NavTab {...TABS[1]} />
        </div>
      </div>
    </div>
  );
}

function NavTab({ to, label, icon: Icon, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex flex-col items-center gap-1 py-1 text-[10px] font-medium transition-colors ${
          isActive ? "text-ink dark:text-white" : "text-ink-soft"
        }`
      }
    >
      <Icon className="h-5 w-5" strokeWidth={2} />
      {label}
    </NavLink>
  );
}
