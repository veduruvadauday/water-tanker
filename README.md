# ClearFlow Tanker Care

Mobile-first water tank cleaning appointments booking site built with Next.js, Node.js/Express and MySQL.

## Run locally

1. Create the database and tables in XAMPP MySQL:

   ```bash
   mysql -u root -p < backend/schema.sql
   ```

2. Copy `backend/.env.example` to `backend/.env` and set the MySQL values. Copy `frontend/.env.local.example` to `frontend/.env.local` if the API is not on `http://localhost:4000/api`.

3. Install dependencies from the project root:

   ```bash
   npm run install:all
   ```

4. Create the first admin account and start both apps:

   ```bash
   npm --prefix backend run seed:admin
   npm run dev
   ```

   Default local login: `admin@clearflow.local` / `ChangeMe123!`. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` before running the seed command to use different credentials.

The public booking page is at `http://localhost:3000`; the admin dashboard is at `/admin`.

## Email notifications

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM` in `backend/.env`. Then configure the notification and sender email addresses in the admin dashboard. If SMTP is not configured, bookings still save successfully and the notification attempt is skipped.
# water-tanker
