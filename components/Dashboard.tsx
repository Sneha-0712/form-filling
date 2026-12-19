"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { FormValues, PersonRecord, ToastMessage, ToastType } from "@/types/record";
import { useRecords } from "@/hooks/useRecords";
import Header from "./Header";
import RecordForm from "./RecordForm";
import RecordTable from "./RecordTable";
import ConfirmDialog from "./ConfirmDialog";
import Toast from "./Toast";

function toFormValues(record: PersonRecord): FormValues {
  return {
    name: record.name,
    age: String(record.age),
    mobile: record.mobile,
    address: record.address,
  };
}

export default function Dashboard() {
  const { records, addRecord, updateRecord, deleteRecord } = useRecords();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PersonRecord | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const formCardRef = useRef<HTMLElement>(null);

  const editingRecord = useMemo(
    () => records.find((r) => r.id === editingId) ?? null,
    [records, editingId],
  );

  const showToast = useCallback((message: string, type: ToastType = "success") => {
    setToast({ id: Date.now(), type, message });
  }, []);
  const closeToast = useCallback(() => setToast(null), []);

  const handleSubmit = (values: FormValues) => {
    if (editingRecord) {
      updateRecord(editingRecord.id, values);
      setEditingId(null);
      showToast(`Record for "${values.name.trim()}" updated successfully.`);
    } else {
      addRecord(values);
      showToast(`Record for "${values.name.trim()}" added successfully.`);
    }
  };

  const handleEdit = (record: PersonRecord) => {
    setEditingId(record.id);
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    // Focus after the form has re-mounted with the record's values.
    window.setTimeout(() => document.getElementById("field-name")?.focus({ preventScroll: true }), 50);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    showToast("Edit cancelled.", "info");
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    deleteRecord(pendingDelete.id);
    if (pendingDelete.id === editingId) setEditingId(null);
    showToast(`Record for "${pendingDelete.name}" deleted.`, "error");
    setPendingDelete(null);
  };
  const cancelDelete = useCallback(() => setPendingDelete(null), []);

  return (
    <>
      <Header />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Form card */}
        <section
          ref={formCardRef}
          aria-labelledby="form-heading"
          className={`scroll-mt-24 overflow-hidden rounded-2xl border bg-white shadow-sm transition-colors duration-300 ${
            editingRecord ? "border-amber-300 ring-4 ring-amber-100" : "border-slate-200/80"
          }`}
        >
          <div
            className={`flex flex-col gap-1 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-5 ${
              editingRecord ? "border-amber-200 bg-amber-50/60" : "border-slate-100"
            }`}
          >
            <div>
              <h1 id="form-heading" className="text-lg font-semibold text-slate-900 sm:text-xl">
                {editingRecord ? "Edit Record" : "Add New Record"}
              </h1>
              <p className="text-sm text-slate-500">
                {editingRecord
                  ? `Updating details for ${editingRecord.name}. Changes replace the existing row.`
                  : "All fields are required. Records are saved in this browser."}
              </p>
            </div>
            {editingRecord && (
              <span className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 sm:mt-0">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
                Edit mode
              </span>
            )}
          </div>
          <div className="px-5 py-5 sm:px-8 sm:py-6">
            {/* key forces a fresh form state whenever we switch between add/edit targets */}
            <RecordForm
              key={editingRecord?.id ?? "new"}
              initialValues={editingRecord ? toFormValues(editingRecord) : undefined}
              isEditing={!!editingRecord}
              onSubmit={handleSubmit}
              onCancelEdit={handleCancelEdit}
            />
          </div>
        </section>

        {/* Records table card – only shown once there is at least one record */}
        {records.length > 0 && (
        <section
          aria-labelledby="records-heading"
          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-8 sm:py-5">
            <div>
              <h2 id="records-heading" className="text-lg font-semibold text-slate-900 sm:text-xl">
                Submitted Records
              </h2>
              <p className="text-sm text-slate-500">Edit or delete any entry using the row actions.</p>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
              {records.length}
            </span>
          </div>
          <RecordTable
            records={records}
            editingId={editingId}
            onEdit={handleEdit}
            onDelete={setPendingDelete}
          />
        </section>
        )}

        <footer className="pb-4 text-center text-xs text-slate-400">
          Built with Next.js, React &amp; Tailwind CSS. Data is stored in your browser&apos;s localStorage.
        </footer>
      </main>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this record?"
        description={
          <>
            You are about to permanently delete the record for{" "}
            <span className="font-semibold text-slate-900">{pendingDelete?.name}</span>. This action
            cannot be undone.
          </>
        }
        confirmLabel="Yes, delete"
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />

      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
