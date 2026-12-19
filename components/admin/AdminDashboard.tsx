"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { FormValues, PersonRecord, ToastMessage, ToastType } from "@/types/record";
import { useRecords } from "@/hooks/useRecords";
import { logout } from "@/app/admin/actions";
import Header from "@/components/Header";
import RecordForm from "@/components/RecordForm";
import RecordTable from "@/components/RecordTable";
import ConfirmDialog from "@/components/ConfirmDialog";
import Toast from "@/components/Toast";

interface AdminDashboardProps {
  initialRecords: PersonRecord[];
  username: string;
}

function toFormValues(record: PersonRecord): FormValues {
  return {
    name: record.name,
    age: String(record.age),
    mobile: record.mobile,
    address: record.address,
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export default function AdminDashboard({ initialRecords, username }: AdminDashboardProps) {
  const { records, reload, updateRecord, deleteRecord } = useRecords(initialRecords);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PersonRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const formCardRef = useRef<HTMLElement>(null);

  const editingRecord = useMemo(
    () => records.find((r) => r.id === editingId) ?? null,
    [records, editingId],
  );

  const visibleRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter((r) =>
      [r.name, r.mobile, r.address, String(r.age)].some((v) => v.toLowerCase().includes(q)),
    );
  }, [records, query]);

  const showToast = useCallback((message: string, type: ToastType = "success") => {
    setToast({ id: Date.now(), type, message });
  }, []);
  const closeToast = useCallback(() => setToast(null), []);

  const handleSubmit = async (values: FormValues): Promise<boolean> => {
    if (!editingRecord) return false;
    try {
      await updateRecord(editingRecord.id, values);
      setEditingId(null);
      showToast(`Record for "${values.name.trim()}" updated successfully.`);
      return true;
    } catch (error) {
      showToast(`Could not update: ${errorMessage(error)}`, "error");
      return false;
    }
  };

  const handleEdit = (record: PersonRecord) => {
    setEditingId(record.id);
    // Wait for the edit card to render before scrolling to it.
    window.setTimeout(() => {
      formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById("field-name")?.focus({ preventScroll: true });
    }, 50);
  };

  const handleCancelEdit = () => setEditingId(null);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await reload();
      showToast("Records refreshed.", "info");
    } catch (error) {
      showToast(`Could not refresh: ${errorMessage(error)}`, "error");
    } finally {
      setIsRefreshing(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete || isDeleting) return;
    const target = pendingDelete;
    setIsDeleting(true);
    try {
      await deleteRecord(target.id);
      if (target.id === editingId) setEditingId(null);
      showToast(`Record for "${target.name}" deleted.`, "error");
      setPendingDelete(null);
    } catch (error) {
      showToast(`Could not delete: ${errorMessage(error)}`, "error");
    } finally {
      setIsDeleting(false);
    }
  };
  const cancelDelete = useCallback(() => {
    if (!isDeleting) setPendingDelete(null);
  }, [isDeleting]);

  return (
    <>
      <Header
        subtitle="Admin Panel"
        actions={
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 text-sm text-slate-600 sm:inline-flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold uppercase text-indigo-700">
                {username.slice(0, 1)}
              </span>
              {username}
            </span>
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                </svg>
                Logout
              </button>
            </form>
          </div>
        }
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {editingRecord && (
          <section
            ref={formCardRef}
            aria-labelledby="edit-heading"
            className="animate-pop-in scroll-mt-24 overflow-hidden rounded-2xl border border-amber-300 bg-white shadow-sm ring-4 ring-amber-100"
          >
            <div className="flex flex-col gap-1 border-b border-amber-200 bg-amber-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-5">
              <div>
                <h2 id="edit-heading" className="text-lg font-semibold text-slate-900 sm:text-xl">
                  Edit Record
                </h2>
                <p className="text-sm text-slate-500">
                  Updating details for {editingRecord.name}. Changes replace the existing row.
                </p>
              </div>
              <span className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 sm:mt-0">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
                Edit mode
              </span>
            </div>
            <div className="px-5 py-5 sm:px-8 sm:py-6">
              <RecordForm
                key={editingRecord.id}
                initialValues={toFormValues(editingRecord)}
                isEditing
                onSubmit={handleSubmit}
                onCancelEdit={handleCancelEdit}
              />
            </div>
          </section>
        )}

        <section
          aria-labelledby="records-heading"
          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
        >
          <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:px-8 sm:py-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div>
                <h1 id="records-heading" className="text-lg font-semibold text-slate-900 sm:text-xl">
                  Submitted Records
                </h1>
                <p className="text-sm text-slate-500">All records stored in the database.</p>
              </div>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
                {records.length}
              </span>
            </div>
            <div className="flex gap-2">
              <div className="relative flex-1 lg:w-72 lg:flex-none">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, mobile, address…"
                  aria-label="Search records"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </div>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing}
                aria-label="Refresh records"
                title="Refresh"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
              </button>
            </div>
          </div>

          {visibleRecords.length > 0 ? (
            <RecordTable
              records={visibleRecords}
              editingId={editingId}
              onEdit={handleEdit}
              onDelete={setPendingDelete}
            />
          ) : (
            <p className="px-6 py-12 text-center text-sm text-slate-500">
              {records.length === 0
                ? "No records have been submitted yet."
                : `No records match "${query.trim()}".`}
            </p>
          )}
        </section>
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
        confirmLabel={isDeleting ? "Deleting…" : "Yes, delete"}
        busy={isDeleting}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />

      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
