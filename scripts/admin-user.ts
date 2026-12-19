// Create an admin account, or change an existing admin's password.
//
//   npm run admin:set -- <username>
//
// You are asked for the password twice (typing is hidden). The password is
// stored in public.admin_users as a scrypt hash, and any existing logins for
// that account are signed out.
import postgres from "postgres";
import { hashPassword, MIN_PASSWORD_LENGTH } from "../lib/password.ts";

function askHidden(question: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const { stdin, stdout } = process;
    if (!stdin.isTTY) {
      reject(new Error("Run this in a terminal so the password can be typed in."));
      return;
    }
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let value = "";
    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === "\r" || char === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          stdout.write("\n");
          resolve(value);
          return;
        }
        if (char === "\u0003") {
          stdout.write("\n");
          process.exit(130); // Ctrl+C
        }
        if (char === "\u007f" || char === "\b") {
          value = value.slice(0, -1);
        } else {
          value += char;
        }
      }
    };
    stdin.on("data", onData);
  });
}

const username = (process.argv[2] ?? "").trim();
if (!/^[A-Za-z0-9._-]{3,50}$/.test(username)) {
  console.error("Usage: npm run admin:set -- <username>");
  console.error("Username: 3–50 characters, letters, digits, dot, underscore or hyphen.");
  process.exit(1);
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local first.");
  process.exit(1);
}

let password: string;
try {
  password = await askHidden(`New password for "${username}": `);
  if (password.length < MIN_PASSWORD_LENGTH) {
    console.error(`✗ Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    process.exit(1);
  }
  if ((await askHidden("Repeat password: ")) !== password) {
    console.error("✗ Passwords do not match.");
    process.exit(1);
  }
} catch (error) {
  console.error(`✗ ${(error as Error).message}`);
  process.exit(1);
}

const sql = postgres(url, { prepare: false, max: 1, ssl: "require" });
try {
  const passwordHash = await hashPassword(password);
  const [user] = await sql<{ id: string; created: boolean }[]>`
    insert into public.admin_users (username, password_hash)
    values (${username}, ${passwordHash})
    on conflict (username) do update set password_hash = excluded.password_hash
    returning id, (xmax = 0) as created
  `;
  const signedOut = await sql`
    delete from public.admin_sessions where user_id = ${user.id}
  `;
  console.log(
    user.created
      ? `✓ Admin "${username}" created.`
      : `✓ Password changed for "${username}". ${signedOut.count} existing login(s) signed out.`,
  );
} catch (error) {
  console.error("✗ Could not save the admin account:", (error as Error).message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
