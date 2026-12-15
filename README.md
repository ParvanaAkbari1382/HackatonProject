# Mentorship Bridge

A lightweight mentorship-matching MVP built with Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL, Prisma, Zod, bcrypt, and server-side sessions.

## Requirements

- Node.js 20.9 or newer
- PostgreSQL 14 or newer, running locally

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and replace `YOUR_PASSWORD` with your local PostgreSQL password. Keep `.env` private; it is ignored by Git.

   ```env
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5433/mentorship_bridge?schema=public"
   ```

   If PostgreSQL runs on a different port, update the port in this URL.

3. Generate Prisma Client, create the database if needed, apply the schema, and load demo accounts:

   ```bash
   npm run db:generate
   npm run db:create
   npm run db:migrate
   npm run db:seed
   ```

   `db:create` connects to PostgreSQL's maintenance database and creates `mentorship_bridge` only when it does not already exist. The database user needs permission to create databases. Prisma migrations create the schema and tables.

4. Start the app:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Student | `alex@bridge.demo` | `BridgeDemo2026!` |
| Mentor | `maya@bridge.demo` | `BridgeDemo2026!` |
| Administrator | `admin@bridge.demo` | `BridgeAdminDemo2026!` |

All demo credentials are for local demonstration only and must not be used in production. Public registration permits only student or mentor accounts; administrator access is created exclusively by the seed script.

Use the student account to explore the dashboard. Mentors can manage incoming connection requests at `/mentor/dashboard`; administrators can view platform totals, accounts, groups, reports, and bookings at `/admin/dashboard`. Administrators can suspend or reactivate student and mentor accounts; suspension revokes active sessions. Students can report a profile or group for administrator review. New accounts are created as students unless the registrant explicitly selects mentor.

## Features

- Responsive student dashboard with session overview, goals, progress, and mentor recommendations.
- Mentor connection requests persisted in PostgreSQL.
- Interest groups with persisted student membership; mentor-led seminars, workshops, and group coaching with free and paid listings and session registration.
- Student profiles, searchable student directory, friendship requests and friend list, student-created groups with member lists and group posts.
- Mentor profiles and listed coaching services, transactional booking of one-to-one availability, booking status and a per-user notification inbox.
- Mentor profile editing, service creation for coaching/monthly/group/seminar/workshop formats, schedule management, booking decisions, student list, and notifications.
- Session requests include a selected available date/time, learning-goal message, and supported delivery mode; duplicate student/slot requests are blocked. Students can cancel, mentors can accept/reject, and mentors can mark accepted past sessions completed.
- Prisma schema, migration workflow, and repeatable demo seed data.
- Sign-up and sign-in validation with Zod and bcrypt password hashes.
- Opaque, random, HTTP-only, same-site session cookies; only a SHA-256 token hash is stored in the database. Sessions expire after 30 days.
- Role-specific protected student, mentor, and administrator dashboards; mentor requests are owner-checked before update.
- Administrator dashboard totals for users, students, mentors, groups, services, and bookings; account suspension/reactivation, group and booking listings, and report resolution.
- Student reports for profiles or groups, with an administrator review queue. Suspended accounts cannot sign in.
- Responsive role-specific workspace navigation and a public landing page with direct access to mentor, student, and group directories.

Public routes include `/`, `/login`, `/register`, `/mentors`, `/students`, and `/groups`. Student routes include `/profile`, `/friends`, `/bookings`, and `/notifications`; student and group profile pages can also be viewed publicly. Mentor tools live at `/mentor/dashboard`, with profile, services, booking requests, and availability accessible from the workspace navigation. Group posting and membership, friend request decisions, service creation, and session booking are validated against the signed-in role on the server.

Paid sessions show their listed price and are marked payment pending/offline. This MVP does not collect or process payments.

## Useful commands

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run db:studio
```

For a fresh database setup, apply migrations before seeding. To create a migration after changing `prisma/schema.prisma`, run `npx prisma migrate dev --name describe_change`.
