"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { FormErrors, FormField as Field, FormValues } from "@/types/record";
import {
  EMPTY_FORM,
  LIMITS,
  hasErrors,
  validateField,
  validateForm,
} from "@/lib/validation";
import FormField, { inputClasses } from "./FormField";

interface RecordFormProps {
  /** Values to start with – the selected row while editing, otherwise empty. */
  initialValues?: FormValues;
  isEditing: boolean;
  /** Resolves true when the record was saved, so the form can clear. */
  onSubmit: (values: FormValues) => Promise<boolean>;
  onCancelEdit: () => void;
}

export default function RecordForm({
  initialValues = EMPTY_FORM,
  isEditing,
  onSubmit,
  onCancelEdit,
}: RecordFormProps) {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const field = event.target.name as Field;
    let value = event.target.value;

    // Keep the age and mobile inputs free of obviously invalid characters.
    if (field === "age") value = value.replace(/\D/g, "").slice(0, 3);
    if (field === "mobile") value = value.replace(/[^\d+\s\-()]/g, "").slice(0, 18);

    setValues((prev) => ({ ...prev, [field]: value }));
    // Re-validate live once the user has left the field at least once.
    if (touched[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
    }
  };

  const handleBlur = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const field = event.target.name as Field;
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, values[field]),
    }));
  };

  const resetForm = () => {
    setValues(EMPTY_FORM);
    setErrors({});
    setTouched({});
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    const nextErrors = validateForm(values);
    setErrors(nextErrors);
    setTouched({ name: true, age: true, mobile: true, address: true });

    if (hasErrors(nextErrors)) {
      // Focus the first invalid field so keyboard users land on the problem.
      const first = (Object.keys(nextErrors) as Field[]).find((f) => nextErrors[f]);
      if (first) document.getElementById(`field-${first}`)?.focus();
      return;
    }

    setIsSubmitting(true);
    const saved = await onSubmit(values);
    setIsSubmitting(false);
    // Keep what the user typed if saving failed, so they can retry.
    if (saved) resetForm();
  };

  const handleReset = () => {
    if (isEditing) {
      onCancelEdit();
    } else {
      resetForm();
    }
  };

  const describedBy = (field: Field) =>
    errors[field] ? `field-${field}-error` : undefined;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-2">
      <div className="grid grid-cols-1 gap-x-6 gap-y-2 md:grid-cols-2">
        <FormField id="field-name" label="Full Name" error={errors.name}>
          <input
            id="field-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Priya Sharma"
            maxLength={LIMITS.nameMax}
            value={values.name}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={!!errors.name}
            aria-describedby={describedBy("name")}
            className={inputClasses(!!errors.name)}
          />
        </FormField>

        <FormField id="field-age" label="Age" error={errors.age}>
          <input
            id="field-age"
            name="age"
            type="number"
            inputMode="numeric"
            min={LIMITS.ageMin}
            max={LIMITS.ageMax}
            placeholder="e.g. 28"
            value={values.age}
            onChange={handleChange}
            onBlur={handleBlur}
            onKeyDown={(e) => {
              // Number inputs accept e, +, -, . by default – block them.
              if (["e", "E", "+", "-", "."].includes(e.key)) e.preventDefault();
            }}
            aria-invalid={!!errors.age}
            aria-describedby={describedBy("age")}
            className={`${inputClasses(!!errors.age)} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
          />
        </FormField>

        <FormField
          id="field-mobile"
          label="Mobile Number"
          error={errors.mobile}
          hint="10 digits, country code optional"
          className="md:col-span-2"
        >
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
              </svg>
            </span>
            <input
              id="field-mobile"
              name="mobile"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="e.g. 9876543210"
              value={values.mobile}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={!!errors.mobile}
              aria-describedby={describedBy("mobile")}
              className={`${inputClasses(!!errors.mobile)} pl-11`}
            />
          </div>
        </FormField>

        <FormField
          id="field-address"
          label="Address"
          error={errors.address}
          hint={`${values.address.length}/${LIMITS.addressMax}`}
          className="md:col-span-2"
        >
          <textarea
            id="field-address"
            name="address"
            rows={3}
            autoComplete="street-address"
            placeholder="House no., street, city, state, PIN code"
            maxLength={LIMITS.addressMax}
            value={values.address}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={!!errors.address}
            aria-describedby={describedBy("address")}
            className={`${inputClasses(!!errors.address)} resize-y`}
          />
        </FormField>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition duration-200 hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200 active:scale-[0.98]"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4" aria-hidden>
            {isEditing ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            )}
          </svg>
          {isEditing ? "Cancel Edit" : "Clear Form"}
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white shadow-md transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 active:translate-y-0 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70 ${
            isEditing
              ? "bg-amber-500 shadow-amber-500/25 hover:bg-amber-600 focus-visible:ring-amber-200"
              : "bg-indigo-600 shadow-indigo-600/25 hover:bg-indigo-700 focus-visible:ring-indigo-200"
          }`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4" aria-hidden>
            {isEditing ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            )}
          </svg>
          {isSubmitting ? "Saving…" : isEditing ? "Update Record" : "Submit"}
        </button>
      </div>
    </form>
  );
}
