# Amani Area Church Services Management System

Modern church management system built with Next.js 15, React 19, Prisma, and PostgreSQL. It includes member management, admin dashboard, events, reports, evangelism tracking, QR features, and user profiles with photo uploads.

## Stack
- Next.js 15 (App Router) + React 19 + TypeScript
- Prisma ORM 6.x + PostgreSQL
- NextAuth.js (credentials) for authentication
- Tailwind CSS v4 for styling
- Nodemailer for email (password reset)

## Quick start
Prerequisites: Node.js 18+ and a PostgreSQL database.

1) Configure environment
- Copy `.env.example` to `.env` and fill values (DATABASE_URL, NEXTAUTH_SECRET, SMTP settings, etc.).

2) Install dependencies
- `npm install`

3) Database setup
- Apply migrations: `npx prisma migrate dev`
- Optional seed: `npm run db:seed`

4) Run the app
- Dev: `npm run dev` (http://localhost:3000)
- Build: `npm run build`
- Start: `npm run start`
- Lint: `npm run lint`

## Default accounts (if you seeded)
- Admin: admin@amanichurch.com / admin123
- Leader: leader@amanichurch.com / user123
- Evangelist: evangelist@amanichurch.com / user123
- Members: david@amanichurch.com / user123, grace@amanichurch.com / user123

## Features
- Authentication with NextAuth (credentials) and role-based access (ADMIN, LEADER, EVANGELIST, MEMBER)
- Admin Users/Members dashboard: search, filter, sort, grid/list, bulk actions, CSV export
- Full CRUD for members with safe cascade delete (prompt and force option)
- Profile management with per-user photo upload/remove
- Events (types: CHURCH_SERVICE, YOUTH, HARVEST) with registrations and posters
- Zones/Cells structure with weekly reports and aggregates
- Evangelism (harvest records) and follow-up assignments
- Email-based password reset flow

## Scripts
- `dev`: Start dev server (Turbopack)
- `build`: Build for production
- `start`: Start production server
- `lint`: Run ESLint
- `db:seed`: Seed the database (uses `prisma/seed.js`)

## Environment variables
Define these in `.env`:
- DATABASE_URL=postgresql://USER:PASS@localhost:5432/amaninext?schema=public
- NEXTAUTH_SECRET=your_generated_secret
- NEXT_PUBLIC_APP_URL=http://localhost:3000
- SMTP_HOST=your.smtp.host
- SMTP_PORT=587
- SMTP_USER=your_smtp_user
- SMTP_PASS=your_smtp_password
- MAIL_FROM="Amani Church <no-reply@amanichurch.com>"

## API overview
All routes live under `src/app/api`.

- Users: `/api/users`
	- GET: list users (includes phone, profileImage)
	- POST: create user
	- PATCH: update fields (admin-only)
	- DELETE: delete user; returns 409 on FK conflict. Retry with `?force=1` to cascade cleanup.
	- PUT: update role (admin-only)

- Profile uploads: `/api/uploads/profile`
	- POST: upload current user profile image (validates type/size; replaces old file)
	- DELETE: remove current user profile image
	- Storage: `public/uploads/profiles` (created on demand)

- Events: `/api/events` (create/list), registrations under `/api/events/...` (see code)

- Auth: NextAuth pages under `/auth/signin`, password reset flow:
	- POST `/api/auth/forgot-password`: send reset email (requires SMTP vars)
	- `/auth/reset-password`: reset UI

Additional modules exist for attendance, reports, zones, cells, QR, and payments; see `src/app/api/*` for details.

## Database models (Prisma)
Key models in `prisma/schema.prisma`:
- User (role, zoneId, profileImage, phone, name parts)
- Zone, Cell (leaders and relations)
- Event, EventRegistration (attendance)
- HarvestRecord (evangelism, follow-up)
- WeeklyReport, CellWeeklyReport, ZoneWeeklyAggregate
- PasswordResetToken, QRCodeToken

## Uploads
- Event posters: `public/uploads/events`
- Profile photos: `public/uploads/profiles`
- Default max size is enforced in the API (see upload route). Ensure the `public/uploads` folder is writable.

## Development notes
- The Members/Admin pages already handle 409 delete conflicts by asking to force-delete, which triggers a safe cascade cleanup on the server.
- Avatars always show a user’s own photo if set; otherwise initials are rendered.

## Troubleshooting
- Prisma P1001 (cannot reach database): Check `DATABASE_URL`, DB is running, and firewall rules.
- SMTP not configured: Forgot-password endpoint will return an error until SMTP vars are set.
- 409 on delete: Use the UI prompt to retry with force, or call `DELETE /api/users/:id?force=1`.

## Project structure (selected)
```
src/
	app/                  # App Router pages and API routes
		api/                # REST-style API endpoints
		admin/users/        # Admin users dashboard
		members/            # Members management
		events/             # Events pages
		auth/               # Sign in / reset password
	components/           # Reusable UI (e.g., ProfileAvatar)
	lib/                  # Auth, Prisma client, email helpers
prisma/                 # Prisma schema, migrations, seed
public/uploads/         # Uploaded files (events, profiles)
```

## License
This project is private. If you need a license file, add one at the repository root.
