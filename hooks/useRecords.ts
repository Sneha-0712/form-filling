"use client";

import { useCallback, useState } from "react";
import type { FormValues, PersonRecord } from "@/types/record";
import { ApiError, recordsApi } from "@/lib/records-client";

/**
 * Admin-side records state. Starts with the records the server rendered,
 * then keeps the list in sync after every update and delete.
 * If the admin session has expired, sends the browser back to the login page.
 */
export function useRecords(initialRecords: PersonRecord[]) {
  const [records, setRecords] = useState<PersonRecord[]>(initialRecords);

  const guard = useCallback(async <T,>(action: () => Promise<T>): Promise<T> => {
    try {
      return await action();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        window.location.assign("/admin/login");
      }
      throw error;
    }
  }, []);

  const reload = useCallback(async () => {
    setRecords(await guard(recordsApi.list));
  }, [guard]);

  const updateRecord = useCallback(
    async (id: string, values: FormValues) => {
      const updated = await guard(() => recordsApi.update(id, values));
      setRecords((prev) => prev.map((r) => (r.id === id ? updated : r)));
      return updated;
    },
    [guard],
  );

  const deleteRecord = useCallback(
    async (id: string) => {
      await guard(() => recordsApi.remove(id));
      setRecords((prev) => prev.filter((r) => r.id !== id));
    },
    [guard],
  );

  return { records, reload, updateRecord, deleteRecord };
}
