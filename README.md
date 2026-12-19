# Data Manager – Form & Records Dashboard

A responsive Next.js (App Router) + TypeScript + Tailwind CSS app for adding, editing and deleting records. Records are stored in a Supabase PostgreSQL database.

## Run it

1. Install dependencies (first time only):
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and replace `[YOUR-DATABASE-PASSWORD]` with your Supabase database password. Percent-encode any special characters (`@` becomes `%40`, `#` becomes `%23`). `.env.local` is git-ignored.
3. Create the database tables (only needed once; safe to run again):
   ```bash
   npm run db:setup
   ```
4. Create an admin account. You'll be asked for the password twice, with typing hidden. Run the same command again to change a password:
   ```bash
   npm run admin:set -- <username>
   ```
5. Start the dev server:
   ```bash
   npm run dev
   ```

- Form page: http://localhost:3000
- Admin page: http://localhost:3000/admin (asks for the admin username and password)

For a production build: `npm run build`, then `npm start`.

## Features

- Form fields: Name, Age, Mobile Number and Address. Every field is required and validated.
  - Name: 2–50 characters; letters, spaces, `.`, `'` and `-` only.
  - Age: a whole number from 1 to 120.
  - Mobile: 10 digits, with an optional country code (`+91 98765 43210` is accepted). Spaces and dashes are removed before saving.
  - Address: 5–250 characters, with a live character counter.
- Each field is checked when you leave it. Submitting checks every field and moves focus to the first invalid one.
- Submit / Clear buttons. In edit mode they become Update Record / Cancel Edit.
- The public page (`/`) shows only the form. Submitted records are visible only on the admin page.
- Admin page (`/admin`): a login screen first, then the records table with search, refresh and logout. Admin accounts and logins are stored in the database. A login lasts 8 hours, logout ends it immediately, and changing a password signs that admin out everywhere.
- Records table: serial numbers are generated automatically, and each row has Edit and Delete buttons. On tablets and desktops the records show as a table; on phones they show as cards.
- Edit fills the form with that row's data. Update changes that same row instead of adding a new one.
- Delete asks for confirmation in a dialog that closes with Esc or a click outside it.
- A notification confirms each add, update or delete. If a save fails, an error notification appears and the form keeps what you typed.
- The server checks every add and update with the same rules as the form, and the database enforces them again with CHECK constraints.

## Database

`db/schema.sql` creates the `public.records` table:

| Column | Type | Rules |
|---|---|---|
| id | uuid | primary key, generated automatically |
| name | text | 2–50 characters |
| age | integer | 1–120 |
| mobile | text | 10 digits, optional `+` country code |
| address | text | 5–250 characters |
| created_at | timestamptz | set automatically when the record is added |
| updated_at | timestamptz | set automatically by a trigger on every update |

`db/schema.sql` also creates two admin tables:

- `admin_users`: username plus a scrypt password hash. Plain-text passwords are never stored.
- `admin_sessions`: one row per login. It holds the SHA-256 hash of the random token in the browser's httpOnly cookie, plus an expiry time.

Row Level Security is turned on for all three tables with no policies. This blocks Supabase's public REST API from reading or changing the table. The app connects from its own server with `DATABASE_URL`, which RLS doesn't restrict.

API routes used by the page:

| Method | Path | Action | Who |
|---|---|---|---|
| GET | `/api/records` | List all records | admin |
| POST | `/api/records` | Add a record | anyone (the form) |
| PUT | `/api/records/:id` | Update a record | admin |
| DELETE | `/api/records/:id` | Delete a record | admin |

## Project structure

```
app/
  admin/              Admin page, login page, login/logout server actions
  api/records/        Route handlers (GET/POST, and PUT/DELETE by id)
  layout.tsx          Root layout, Inter font, metadata
  page.tsx            Server component that renders <Dashboard />
  globals.css         Tailwind v4 import, theme tokens, animations
components/
  Dashboard.tsx       Public page: the form and notifications
  admin/              Admin dashboard (table, edit, delete, search) and login form
  RecordForm.tsx      Form inputs and validation
  FormField.tsx       Shared label / error / hint wrapper and input styles
  RecordTable.tsx     Table on tablet and desktop, cards on mobile
  ConfirmDialog.tsx   Delete confirmation dialog
  Toast.tsx           Notification that closes by itself
  Header.tsx
hooks/
  useRecords.ts       Records list in useState, loaded from and saved through the API
lib/
  db.ts               Postgres connection (server only)
  records.ts          Database queries (server only)
  records-client.ts   Browser helpers for calling the API
  auth.ts             Admin login check and database-backed sessions
  password.ts         scrypt password hashing (also used by admin:set)
  api.ts              Request validation and error helpers for the API
  validation.ts       Validation rules for each field (shared by form and server)
db/
  schema.sql          Table, constraints, updated_at trigger, RLS
scripts/
  db-setup.mjs        Runs schema.sql (npm run db:setup)
  admin-user.ts       Creates an admin or changes a password (npm run admin:set)
types/
  record.ts           Shared TypeScript types
```
