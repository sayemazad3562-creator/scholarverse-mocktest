# ScholarVerse Grand Scholarship Mock Test — Registration Website

A full website for running a large-scale (3,000–5,000 participant) Class VIII
scholarship mock test: public marketing site with live countdown and KPIs,
a tiered-pricing registration flow with bKash transaction verification, and
a multi-admin backend panel to confirm/reject registrations and assign
sequential registration numbers.

## What's included

**Public site**
- Home page — hero, live countdown to exam day, live KPI counters (confirmed
  registrations, male/female split, participating schools), live pricing tiers
- `/register` — registration form (student, school, guardians, contacts,
  bKash Transaction ID) with the current price tier shown live
- `/status` — students/parents can check registration status by phone number
  or registration number

**Admin panel** (`/admin`)
- Email + password login, supports multiple separate admin accounts
- Pending queue: confirm or reject each registration (with a reason)
- Confirming a registration assigns the next sequential registration number,
  starting at **26080001**, guaranteed unique even under concurrent admin use
- Search/filter by name, school, phone, transaction ID, or reg number
- CSV export
- Settings page: edit exam name/date/venue, bKash number, and the three
  pricing tiers — changes apply instantly on the live site, no redeploy
- Add additional admin accounts

**Pricing logic** (defaults, editable from Settings)
- Registrations 1–100 → ৳690
- Registrations 101–1,000 → ৳1,190
- Registrations 1,001+ → ৳1,990

Price is locked in for a student the moment they submit the form (based on
how many students are already registered or pending ahead of them), so it
won't change while their payment is being verified.

## Tech stack

- **Next.js 16** (App Router, TypeScript, Tailwind CSS)
- **PostgreSQL** — via the pure-JS `pg` driver (no native binary compilation
  step, which matters for serverless hosts)
- **JWT sessions** (`jose`) in httpOnly cookies for admin auth
- **Zod** for validation

Postgres was chosen deliberately over SQLite: serverless hosts like Vercel
wipe local files between requests, so anything storing real registration
data needs a real external database that persists.

---

## 1. Local setup

### Requirements
- Node.js 20+
- A PostgreSQL database (local, or a free hosted one — see deployment below)

### Steps

```bash
npm install

# Copy the environment template and fill in your values
cp .env.example .env.local
```

Edit `.env.local`:

```
DATABASE_URL=postgresql://user:password@host:5432/dbname
SESSION_SECRET=<a long random string>
```

Generate a `SESSION_SECRET` with:

```bash
openssl rand -base64 32
```

Then apply the database schema (safe to re-run — it only creates tables if
they don't already exist, and only seeds default settings if none exist):

```bash
npx tsx scripts/migrate.ts
```

Create your first admin account:

```bash
npx tsx scripts/create-admin.ts "Your Name" "you@example.com" "a-strong-password"
```

Run the dev server:

```bash
npm run dev
```

Visit `http://localhost:3000` for the public site and
`http://localhost:3000/admin/login` to sign in to the admin panel.

---

## 2. Before you go live — things to change

All of these are editable from **Admin → Settings** once you're logged in,
no code changes needed:

- **Exam name, date, venue** — currently placeholder values
- **bKash merchant number** — currently a placeholder (`01700-000000`)
- **Pricing tiers** — currently 690 / 1190 / 1990 with the limits you specified

One thing that does need a code/asset change: if you want a bKash QR code
image shown on the registration page (in addition to the number), add the
image to `public/` and reference it in
`src/app/(public)/register/page.tsx` inside the `PaymentInstructions`
component.

---

## 3. Deploying

You need two things live: the Next.js app itself, and a Postgres database
it can reach. Two good free/cheap options:

### Option A — Railway (simplest, one platform for everything)

1. Push this project to a GitHub repository.
2. Go to railway.app → **New Project** → **Deploy from
   GitHub repo** → pick your repo.
3. In the same project, click **+ New** → **Database** → **Add PostgreSQL**.
   Railway automatically creates a `DATABASE_URL` variable.
4. In your web service → **Variables**, add:
   - `DATABASE_URL` → click "Add Reference" and point it at the Postgres
     service's `DATABASE_URL` (Railway makes this a one-click reference)
   - `SESSION_SECRET` → paste a value from `openssl rand -base64 32`
5. Railway will detect Next.js automatically and run `npm run build` /
   `npm start`.
6. After the first deploy, run the migration once. Easiest way: open the
   Railway service's **Shell** (or use `railway run`) and run:
   ```bash
   npx tsx scripts/migrate.ts
   npx tsx scripts/create-admin.ts "Your Name" "you@example.com" "a-strong-password"
   ```
7. Visit your Railway-provided URL. Done.

### Option B — Vercel + Neon (free Postgres)

1. Go to neon.tech, create a free project, and copy the
   connection string it gives you (starts with `postgresql://...`).
2. Push this project to GitHub.
3. Go to vercel.com → **Add New Project** → import your
   repo.
4. In **Environment Variables**, add:
   - `DATABASE_URL` → the Neon connection string
   - `SESSION_SECRET` → a value from `openssl rand -base64 32`
5. Deploy.
6. Run the migration and create your first admin from your own machine,
   pointed at the Neon database (put the Neon connection string in your
   local `.env.local` temporarily):
   ```bash
   npx tsx scripts/migrate.ts
   npx tsx scripts/create-admin.ts "Your Name" "you@example.com" "a-strong-password"
   ```
7. Visit your Vercel URL. Done.

Either way, once it's deployed, all further changes (exam date, bKash
number, pricing, adding more admins) are done through the Admin → Settings
page — no redeploy required.

---

## 4. Adding more admin accounts later

Once you have one admin logged in, go to **Admin → Settings → Admin
accounts** and add more directly from the UI. (The `create-admin.ts` script
is only needed to create the very first account, since the admin panel
itself requires being logged in already.)

---

## 5. Project structure

```
src/
  app/
    (public)/          # marketing site, register, status — public layout
    admin/             # admin panel — separate layout, auth-protected
    api/               # all backend routes
  components/          # shared UI (header, footer, countdown, KPI stats)
  lib/
    db.ts               # Postgres connection pool
    auth.ts              # admin session (JWT) helpers
    settings.ts          # settings + pricing tier logic
    registrations.ts      # registration CRUD, race-safe reg-no assignment
    validation.ts         # Zod schemas
scripts/
  schema.sql            # database schema (run via migrate.ts)
  migrate.ts             # applies schema.sql
  create-admin.ts        # creates/updates one admin account
```

## 6. Notes on data safety

- Registration numbers are assigned inside a database transaction with a
  row lock, so two admins confirming registrations at the same moment can
  never be given the same number.
- Rejecting a registration never deletes it — it stays in the database with
  status `rejected` and a reason, so you have a full audit trail.
- The public homepage only ever shows **confirmed** counts — pending
  registrations don't inflate the public KPI numbers.
