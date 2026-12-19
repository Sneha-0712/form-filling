// Creates the database tables from db/schema.sql.
// Run with: npm run db:setup   (reads DATABASE_URL from .env.local)
import { readFile } from "node:fs/promises";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url || url.includes("[YOUR-DATABASE-PASSWORD]")) {
  console.error(
    "DATABASE_URL is missing or still has the password placeholder. Set it in .env.local first.",
  );
  process.exit(1);
}

// prepare: false is required by Supabase's transaction pooler (port 6543).
const sql = postgres(url, { prepare: false, max: 1, ssl: "require" });

try {
  const schema = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");
  await sql.unsafe(schema);
  const [{ count }] = await sql`select count(*)::int as count from public.records`;
  console.log(`✓ Database ready. public.records has ${count} row(s).`);
} catch (error) {
  console.error("✗ Database setup failed:", error.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
