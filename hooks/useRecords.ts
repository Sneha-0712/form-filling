"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormValues, PersonRecord } from "@/types/record";
import { normalizeMobile } from "@/lib/validation";

const STORAGE_KEY = "form-data-manager:records";

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function isPersonRecord(value: unknown): value is PersonRecord {
  if (!value || typeof value !== "object") return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.id === "string" &&
    typeof r.name === "string" &&
    typeof r.age === "number" &&
    typeof r.mobile === "string" &&
    typeof r.address === "string"
  );
}

function toRecordData(values: FormValues) {
  return {
    name: values.name.trim(),
    age: Number(values.age),
    mobile: normalizeMobile(values.mobile.trim()),
    address: values.address.trim(),
  };
}

/**
 * Keeps records in React state and mirrors them to localStorage.
 * Loading happens after mount so server and client render the same markup.
 */
export function useRecords() {
  const [records, setRecords] = useState<PersonRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load once on the client.
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) setRecords(parsed.filter(isPersonRecord));
      }
    } catch (error) {
      console.error("Could not read saved records:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Persist on every change (only after the initial load, so we never
  // overwrite saved data with the empty initial array).
  useEffect(() => {
    if (!isLoaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (error) {
      console.error("Could not save records:", error);
    }
  }, [records, isLoaded]);

  const addRecord = useCallback((values: FormValues): PersonRecord => {
    const record: PersonRecord = {
      id: createId(),
      ...toRecordData(values),
      createdAt: Date.now(),
    };
    setRecords((prev) => [...prev, record]);
    return record;
  }, []);

  const updateRecord = useCallback((id: string, values: FormValues) => {
    setRecords((prev) =>
      prev.map((record) =>
        record.id === id
          ? { ...record, ...toRecordData(values), updatedAt: Date.now() }
          : record,
      ),
    );
  }, []);

  const deleteRecord = useCallback((id: string) => {
    setRecords((prev) => prev.filter((record) => record.id !== id));
  }, []);

  return { records, isLoaded, addRecord, updateRecord, deleteRecord };
}
