import type { ReactNode } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Label + input slot + error/hint text, shared by every form input. */
export default function FormField({
  id,
  label,
  error,
  hint,
  className = "",
  children,
}: FormFieldProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label} <span className="text-rose-500">*</span>
      </label>
      {children}
      <div className="flex min-h-5 items-start justify-between gap-2 text-xs">
        {error ? (
          <p id={`${id}-error`} role="alert" className="flex items-center gap-1 text-rose-600">
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5 shrink-0" aria-hidden>
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-4a1 1 0 00-1 1v3a1 1 0 102 0V7a1 1 0 00-1-1zm0 8a1 1 0 100-2 1 1 0 000 2z"
                clipRule="evenodd"
              />
            </svg>
            {error}
          </p>
        ) : (
          <span />
        )}
        {hint && <span className="shrink-0 text-slate-400">{hint}</span>}
      </div>
    </div>
  );
}

export function inputClasses(hasError: boolean): string {
  const base =
    "w-full rounded-xl border bg-white px-4 py-2.5 text-slate-900 shadow-sm outline-none transition duration-200 placeholder:text-slate-400 focus:ring-4";
  return hasError
    ? `${base} border-rose-400 focus:border-rose-500 focus:ring-rose-100`
    : `${base} border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-100`;
}
