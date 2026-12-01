import { X } from "lucide-react";

export default function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-card-dark p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3">
          <h2 className="text-lg font-bold text-ink dark:text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:bg-black/5 dark:hover:bg-white/5"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
