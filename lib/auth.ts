import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";

/**
 * Admin authentication backed by the database.
 *
 * - Accounts live in public.admin_users (scrypt password hashes).
 * - A login creates a row in public.admin_sessions. The browser gets a random
 *   token in an httpOnly cookie; the database stores only its SHA-256 hash.
 * - Logging out deletes the session row, so the cookie stops working at once.
 */

export const SESSION_COOKIE = "admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export interface AdminSession {
  userId: string;
  username: string;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Checked when a username doesn't exist, so a wrong username takes as long
// as a wrong password and doesn't reveal which usernames are real.
let dummyHash: Promise<string> | undefined;

/** Returns the admin account when the username and password match, else null. */
export async function verifyAdminCredentials(
  username: string,
  password: string,
): Promise<AdminSession | null> {
  const sql = getDb();
  const [user] = await sql<{ id: string; username: string; password_hash: string }[]>`
    select id, username, password_hash
    from public.admin_users
    where lower(username) = lower(${username})
    limit 1
  `;

  if (!user) {
    dummyHash ??= hashPassword(randomBytes(16).toString("hex"));
    await verifyPassword(password, await dummyHash);
    return null;
  }

  const ok = await verifyPassword(password, user.password_hash);
  return ok ? { userId: user.id, username: user.username } : null;
}

/** The logged-in admin, or null. Works in pages, route handlers and actions. */
export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token || token.length > 200) return null;

  const sql = getDb();
  const [row] = await sql<{ user_id: string; username: string }[]>`
    select s.user_id, u.username
    from public.admin_sessions s
    join public.admin_users u on u.id = s.user_id
    where s.token_hash = ${hashToken(token)} and s.expires_at > now()
    limit 1
  `;
  return row ? { userId: row.user_id, username: row.username } : null;
}

export async function startAdminSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const sql = getDb();

  // Tidy up expired sessions while we're here.
  await sql`delete from public.admin_sessions where expires_at <= now()`;
  await sql`
    insert into public.admin_sessions (token_hash, user_id, expires_at)
    values (${hashToken(token)}, ${userId}, now() + ${`${SESSION_TTL_SECONDS} seconds`}::interval)
  `;

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function endAdminSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await getDb()`delete from public.admin_sessions where token_hash = ${hashToken(token)}`;
  }
  store.delete(SESSION_COOKIE);
}
