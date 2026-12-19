"use client";

import { useEffect } from "react";
import type { ToastMessage } from "@/types/record";

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
  duration?: number;
}

const STYLES = {
  success: { ring: "ring-emerald-200", icon: "bg-emerald-100 text-emerald-600", bar: "bg-emerald-500" },
  error: { ring: "ring-rose-200", icon: "bg-rose-100 text-rose-600", bar: "bg-rose-500" },
  info: { ring: "ring-indigo-200", icon: "bg-indigo-100 text-indigo-600", bar: "bg-indigo-500" },
} as const;

/** Auto-dismissing notification shown in the top-right corner. */
export default function Toast({ toast, onClose, duration = 3500 }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onClose, duration);
    return () => window.clearTimeout(timer);
  }, [toast, onClose, duration]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex justify-center sm:inset-x-auto sm:right-6 sm:top-6"
    >
      {toast && (
        <div
          key={toast.id}
          role="status"
          className={`animate-slide-in pointer-events-auto relative flex w-full max-w-sm items-center gap-3 overflow-hidden rounded-xl bg-white p-4 pr-10 shadow-xl ring-1 ${STYLES[toast.type].ring}`}
        >
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${STYLES[toast.type].icon}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-5 w-5" aria-hidden>
              {toast.type === "error" ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : toast.type === "info" ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M12 8.25h.008v.008H12V8.25z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              )}
            </svg>
          </span>
          <p className="text-sm font-medium text-slate-800">{toast.message}</p>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-2 top-2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Dismiss notification"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden>
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
          <span
            className={`animate-shrink absolute bottom-0 left-0 h-1 w-full origin-left ${STYLES[toast.type].bar}`}
            style={{ animationDuration: `${duration}ms` }}
          />
        </div>
      )}
    </div>
  );
}
