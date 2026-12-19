"use client";

import { useCallback, useState } from "react";
import type { FormValues, ToastMessage, ToastType } from "@/types/record";
import { recordsApi } from "@/lib/records-client";
import Header from "./Header";
import RecordForm from "./RecordForm";
import Toast from "./Toast";

/** Public page: just the form. Submitted records are managed on /admin. */
export default function Dashboard() {
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((message: string, type: ToastType = "success") => {
    setToast({ id: Date.now(), type, message });
  }, []);
  const closeToast = useCallback(() => setToast(null), []);

  /** Returns true when the database saved the record, so the form can clear. */
  const handleSubmit = async (values: FormValues): Promise<boolean> => {
    try {
      await recordsApi.create(values);
      showToast(`Thank you, ${values.name.trim()}! Your details were submitted successfully.`);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong.";
      showToast(`Could not submit: ${message}`, "error");
      return false;
    }
  };

  return (
    <>
      <Header />

      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <section
          aria-labelledby="form-heading"
          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
        >
          <div className="border-b border-slate-100 px-5 py-4 sm:px-8 sm:py-5">
            <h1 id="form-heading" className="text-lg font-semibold text-slate-900 sm:text-xl">
              Add New Record
            </h1>
            <p className="text-sm text-slate-500">All fields are required.</p>
          </div>
          <div className="px-5 py-5 sm:px-8 sm:py-6">
            <RecordForm isEditing={false} onSubmit={handleSubmit} onCancelEdit={() => {}} />
          </div>
        </section>
      </main>

      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
