# Data Manager – Form & Records Dashboard

A responsive Next.js (App Router) + TypeScript + Tailwind CSS app for adding, editing and deleting records. Records are saved in `localStorage`, so they are still there after a page refresh.

## Run it

```bash
npm install      # first time only
npm run dev      # start the dev server
```

Open http://localhost:3000.

For a production build: `npm run build`, then `npm start`.

## Features

- Form fields: Name, Age, Mobile Number and Address. Every field is required and validated.
  - Name: 2–50 characters; letters, spaces, `.`, `'` and `-` only.
  - Age: a whole number from 1 to 120.
  - Mobile: 10 digits, with an optional country code (`+91 98765 43210` is accepted). Spaces and dashes are removed before saving.
  - Address: 5–250 characters, with a live character counter.
- Each field is checked when you leave it. Submitting checks every field and moves focus to the first invalid one.
- Submit / Clear buttons. In edit mode they become Update Record / Cancel Edit.
- Records table: serial numbers are generated automatically, and each row has Edit and Delete buttons. On tablets and desktops the records show as a table; on phones they show as cards.
- Edit fills the form with that row's data. Update changes that same row instead of adding a new one.
- Delete asks for confirmation in a dialog that closes with Esc or a click outside it.
- A notification confirms each add, update or delete.

## Project structure

```
app/
  layout.tsx          Root layout, Inter font, metadata
  page.tsx            Server component that renders <Dashboard />
  globals.css         Tailwind v4 import, theme tokens, animations
components/
  Dashboard.tsx       Page state: edit mode, delete confirmation, notifications
  RecordForm.tsx      Form inputs and validation
  FormField.tsx       Shared label / error / hint wrapper and input styles
  RecordTable.tsx     Table on tablet and desktop, cards on mobile
  ConfirmDialog.tsx   Delete confirmation dialog
  Toast.tsx           Notification that closes by itself
  Header.tsx
hooks/
  useRecords.ts       useState records array, saved to localStorage, add/update/delete
lib/
  validation.ts       Validation rules for each field
types/
  record.ts           Shared TypeScript types
```
