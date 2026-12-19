import "server-only";
import postgres from "postgres";
import type { PersonRecord } from "@/types/record";

declare global {
  // Reuse one connection pool across hot reloads in development.
  var __sql: ReturnType<typeof postgres> | undefined;
}

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local (see .env.example).");
  }
  return postgres(url, {
    prepare: false, // required by Supabase's transaction pooler (port 6543)
    ssl: "require",
    max: 5,
    idle_timeout: 20,
  });
}

export function getDb() {
  globalThis.__sql ??= createClient();
  return globalThis.__sql;
}

interface RecordRow {
  id: string;
  name: string;
  age: number;
  mobile: string;
  address: string;
  created_at: Date;
  updated_at: Date | null;
}

export function toPersonRecord(row: RecordRow): PersonRecord {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    mobile: row.mobile,
    address: row.address,
    createdAt: new Date(row.created_at).getTime(),
    updatedAt: row.updated_at ? new Date(row.updated_at).getTime() : undefined,
  };
}

export type { RecordRow };
