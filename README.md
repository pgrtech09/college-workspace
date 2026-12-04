# PGR WorkSphere

**One College. One Platform. Every Action.**

PGR WorkSphere is a College Management and Campus Workspace platform by **PGR Tech**.
Students, faculty, class in-charges, HODs and college management use one application and
each sees a dashboard that matches their role, department, class and permissions.

The goal is fewer separate apps, less paperwork and fewer scattered WhatsApp updates.

---

## User roles

| Role | Purpose |
|---|---|
| Student | Attendance, timetable, assignments, materials, exams, results, leave requests |
| Faculty | Classes, attendance, assignments and evaluation, materials, announcements |
| Class / Department In-charge | Monitor a class, verify requests, report to the HOD |
| HOD | Run a department, approve requests, review academic reports |
| College Management | Institution-wide setup, circulars, calendar, approvals |
| PGR Tech Platform Administrator | Manage institutions and platform support |

---

## Modules (planned)

Authentication, role-based dashboards, institution, departments, faculty, students,
classes and sections, subjects, attendance, assignments and submissions, study materials,
timetable, examinations, results, leave requests, announcements and circulars,
communication, academic reports, notifications, institution settings.

---

## Tech stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | Tailwind CSS (light and dark theme) |
| Authentication, database, storage | Supabase (from Phase 2) |
| Notifications | In-app, email (Brevo) and browser push (Phase 8) |
| Source code | GitHub |
| Hosting | GitHub Pages |

All development is done in the browser. No local installation is needed.

---

## Development phases

| Phase | Scope | Status |
|---|---|---|
| 1 | Architecture and UI foundation | In progress |
| 2 | Authentication and user profiles | Planned |
| 3 | Institution, department and role management | Planned |
| 4 | Role-based dashboards | Planned |
| 5 | Academic modules | Planned |
| 6 | Attendance, assignments and submissions | Planned |
| 7 | Announcements, circulars, leave and messaging | Planned |
| 8 | Email, in-app and push notifications | Planned |
| 9 | Security, reports and testing | Planned |
| 10 | PWA and deployment | Planned |

---

## Project structure

```
src/
  app/providers/      Theme and role preview providers
  components/layout/  Public site and app shell (sidebar, bottom bar)
  components/ui/      Reusable pieces
  config/             Navigation and dashboard definitions
  pages/              One file per screen
```

---

## Security principles

- Only the public Supabase URL and anon key are used in the frontend.
- The Supabase service-role key is never placed in frontend code or on GitHub.
- Permissions are enforced in the database with Row Level Security, not only in the UI.
- Users only see information they are authorised to see.

---

## Environment variables (from Phase 2)

Add them in GitHub under Settings, Secrets and variables, Actions, **Variables**:

```
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Never commit real secret keys.

---

&copy; PGR Tech. All rights reserved.
