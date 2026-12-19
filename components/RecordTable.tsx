"use client";

import type { PersonRecord } from "@/types/record";

interface RecordTableProps {
  records: PersonRecord[];
  editingId: string | null;
  onEdit: (record: PersonRecord) => void;
  onDelete: (record: PersonRecord) => void;
}

function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
  );
}

const editBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition duration-200 hover:border-indigo-600 hover:bg-indigo-600 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100 active:scale-95";
const deleteBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-100 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition duration-200 hover:border-rose-600 hover:bg-rose-600 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 active:scale-95";

function RowActions({
  record,
  onEdit,
  onDelete,
}: {
  record: PersonRecord;
  onEdit: (r: PersonRecord) => void;
  onDelete: (r: PersonRecord) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={() => onEdit(record)} className={editBtn} aria-label={`Edit ${record.name}`}>
        <EditIcon /> Edit
      </button>
      <button type="button" onClick={() => onDelete(record)} className={deleteBtn} aria-label={`Delete ${record.name}`}>
        <DeleteIcon /> Delete
      </button>
    </div>
  );
}

export default function RecordTable({
  records,
  editingId,
  onEdit,
  onDelete,
}: RecordTableProps) {
  if (records.length === 0) return null;

  return (
    <>
      {/* Tablet & desktop: real table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th scope="col" className="w-20 px-6 py-3.5">S. No.</th>
              <th scope="col" className="px-6 py-3.5">Name</th>
              <th scope="col" className="w-20 px-6 py-3.5">Age</th>
              <th scope="col" className="px-6 py-3.5">Mobile Number</th>
              <th scope="col" className="px-6 py-3.5">Address</th>
              <th scope="col" className="w-44 px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records.map((record, index) => {
              const isActive = record.id === editingId;
              return (
                <tr
                  key={record.id}
                  className={`group transition-colors duration-150 ${
                    isActive ? "bg-amber-50/70" : "hover:bg-indigo-50/40"
                  }`}
                >
                  <td className="px-6 py-4">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 transition group-hover:bg-indigo-100 group-hover:text-indigo-700">
                      {index + 1}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900">
                    <div className="flex items-center gap-2">
                      {record.name}
                      {isActive && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                          Editing
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-700">{record.age}</td>
                  <td className="px-6 py-4 font-mono text-[13px] text-slate-700">{record.mobile}</td>
                  <td className="max-w-xs px-6 py-4 text-slate-600">
                    <p className="whitespace-pre-line break-words">{record.address}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end">
                      <RowActions record={record} onEdit={onEdit} onDelete={onDelete} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked cards */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {records.map((record, index) => {
          const isActive = record.id === editingId;
          return (
            <li
              key={record.id}
              className={`p-4 transition-colors ${isActive ? "bg-amber-50/70" : ""}`}
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">{record.name}</p>
                    <p className="text-xs text-slate-500">{record.age} years</p>
                  </div>
                </div>
                {isActive && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                    Editing
                  </span>
                )}
              </div>
              <dl className="mb-4 space-y-2 text-sm">
                <div className="flex gap-2">
                  <dt className="w-16 shrink-0 text-slate-400">Mobile</dt>
                  <dd className="font-mono text-[13px] text-slate-700">{record.mobile}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-16 shrink-0 text-slate-400">Address</dt>
                  <dd className="whitespace-pre-line break-words text-slate-700">{record.address}</dd>
                </div>
              </dl>
              <RowActions record={record} onEdit={onEdit} onDelete={onDelete} />
            </li>
          );
        })}
      </ul>
    </>
  );
}
