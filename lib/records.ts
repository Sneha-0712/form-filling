import "server-only";
import { getDb, toPersonRecord, type RecordRow } from "@/lib/db";
import type { PersonRecord } from "@/types/record";

/** Clean, validated values ready to be written to the database. */
export interface RecordInput {
  name: string;
  age: number;
  mobile: string;
  address: string;
}

const COLUMNS = ["name", "age", "mobile", "address"] as const;

export async function listRecords(): Promise<PersonRecord[]> {
  const sql = getDb();
  const rows = await sql<RecordRow[]>`
    select id, name, age, mobile, address, created_at, updated_at
    from public.records
    order by created_at asc, id asc
  `;
  return rows.map(toPersonRecord);
}

export async function createRecord(input: RecordInput): Promise<PersonRecord> {
  const sql = getDb();
  const [row] = await sql<RecordRow[]>`
    insert into public.records ${sql(input, ...COLUMNS)}
    returning id, name, age, mobile, address, created_at, updated_at
  `;
  return toPersonRecord(row);
}

/** Returns null when no record has that id. */
export async function updateRecord(id: string, input: RecordInput): Promise<PersonRecord | null> {
  const sql = getDb();
  const [row] = await sql<RecordRow[]>`
    update public.records
    set ${sql(input, ...COLUMNS)}
    where id = ${id}
    returning id, name, age, mobile, address, created_at, updated_at
  `;
  return row ? toPersonRecord(row) : null;
}

/** Returns false when no record has that id. */
export async function deleteRecord(id: string): Promise<boolean> {
  const sql = getDb();
  const result = await sql`delete from public.records where id = ${id}`;
  return result.count > 0;
}
