# School Management System — Project Summary

## What is This Project?

This is a **School Management System** web application built for **"In Christ is Life Prep School"**. It is a full-stack, role-based dashboard application that allows administrators, teachers, students, and parents to manage and view academic data — including students, teachers, classes, subjects, lessons, exams, assignments, results, attendance, events, and announcements.

---

## Technology Stack

| Layer           | Technology                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Framework**   | [Next.js 14](https://nextjs.org/) (App Router)                           |
| **Language**    | TypeScript                                                                |
| **Styling**     | TailwindCSS 3.4 with custom color tokens (`lamaSky`, `lamaPurple`, `lamaYellow`) |
| **Database**    | PostgreSQL via [Prisma ORM](https://www.prisma.io/) (v6)                 |
| **Auth**        | [Clerk](https://clerk.com/) (`@clerk/nextjs`, `@clerk/elements`)         |
| **File Upload** | [Cloudinary](https://cloudinary.com/) (`next-cloudinary`, `@cloudinary/react`) |
| **Charts**      | [Recharts](https://recharts.org/) (attendance, count, finance charts)    |
| **Calendar**    | [React Big Calendar](https://jquense.github.io/react-big-calendar/) + `react-calendar` |
| **Forms**       | [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) validation |
| **Notifications** | [React Toastify](https://fkhadra.github.io/react-toastify/)           |
| **Font**        | Inter (Google Fonts)                                                      |

---

## Architecture Overview

```
src/
├── app/
│   ├── layout.tsx              # Root layout (ClerkProvider, ToastContainer, Inter font)
│   ├── globals.css             # Global styles + React Big Calendar overrides
│   ├── [[...sign-in]]/         # Clerk sign-in page (catch-all route)
│   │   └── page.tsx
│   └── (dashboard)/            # Route group — all protected dashboard pages
│       ├── layout.tsx          # Sidebar (logo + Menu) + main content area (Navbar + children)
│       ├── admin/page.tsx      # Admin dashboard (cards, charts, calendar, announcements)
│       ├── teacher/page.tsx    # Teacher dashboard (schedule calendar, announcements)
│       ├── student/page.tsx    # Student dashboard (class schedule, events, announcements)
│       ├── parent/page.tsx     # Parent dashboard (child's schedule, announcements)
│       └── list/               # Data listing pages (11 entities)
│           ├── students/       # Student list + [id] detail page
│           ├── teachers/       # Teacher list + [id] detail page
│           ├── parents/
│           ├── subjects/
│           ├── classes/
│           ├── lessons/
│           ├── exams/
│           ├── assignments/
│           ├── results/
│           ├── attendance/
│           ├── events/
│           └── announcements/
├── components/
│   ├── Menu.tsx                # Sidebar navigation (role-filtered menu items)
│   ├── Navbar.tsx              # Top bar (search, messages, announcements, user info via Clerk)
│   ├── UserCards.tsx           # Summary count cards (admin, teacher, student, parent)
│   ├── Table.tsx               # Reusable table component
│   ├── TableSearch.tsx         # Search input for tables
│   ├── Pagination.tsx          # Paginated navigation (10 items per page)
│   ├── FormModal.tsx           # Modal wrapper for CRUD forms
│   ├── FormContainer.tsx       # Server component that fetches relational data for forms
│   ├── InputField.tsx          # Reusable form input component
│   ├── BigCalendar.tsx         # Weekly schedule calendar (React Big Calendar)
│   ├── BigCalenderContainer.tsx# Server-side data fetcher for BigCalendar
│   ├── EventCalendar.tsx       # Small date picker calendar (react-calendar)
│   ├── EventCalenderContainer.tsx # Server-side event fetcher
│   ├── EventList.tsx           # List of upcoming events
│   ├── Annoucement.tsx         # Announcements sidebar widget
│   ├── CountChart.tsx          # Male/Female pie chart (Recharts)
│   ├── CountChartContainer.tsx # Server data fetcher for count chart
│   ├── AttendanceChart.tsx     # Weekly attendance bar chart (Recharts)
│   ├── AttendanceChartContainer.tsx # Server data fetcher for attendance chart
│   ├── FinanceChart.tsx        # Income/Expense line chart (Recharts)
│   ├── Performance.tsx         # Student performance radial chart
│   ├── StudentAttendanceCart.tsx# Student-specific attendance chart
│   └── forms/                  # CRUD form components
│       ├── StudentForm.tsx
│       ├── TeacherForm.tsx
│       ├── SubjectForm.tsx
│       ├── ClassForm.tsx
│       ├── ExamForm.tsx
│       └── AnnouncementForm.tsx
├── lib/
│   ├── prisma.ts               # Prisma client singleton
│   ├── actions.ts              # Server actions (CRUD for Subject, Class, Teacher, Student, Exam)
│   ├── formValidationSchema.tsx# Zod schemas for form validation
│   ├── settings.tsx            # Route access map + pagination settings
│   ├── data.ts                 # Static/mock data for initial development
│   └── utils.ts                # Schedule utility (adjustScheduleToWorkWeek)
└── middleware.ts               # Clerk auth middleware with role-based route protection
```

---

## Database Schema (PostgreSQL via Prisma)

The database consists of **14 models** and **2 enums**:

### Core Entity Models

| Model          | Description                                              | Key Fields                                                      |
|----------------|----------------------------------------------------------|-----------------------------------------------------------------|
| **Admin**      | System administrators                                    | `id`, `username`                                                |
| **Teacher**    | Teaching staff                                           | `id`, `username`, `name`, `surname`, `email`, `phone`, `sex`, `birthday`, `bloodType`, `img` |
| **Student**    | Enrolled students                                        | Same as Teacher + `parentId`, `classId`, `gradeId`              |
| **Parent**     | Parents/guardians of students                            | `id`, `username`, `name`, `surname`, `email`, `phone`, `address` |

### Academic Structure Models

| Model          | Description                                              | Key Fields                                                      |
|----------------|----------------------------------------------------------|-----------------------------------------------------------------|
| **Grade**      | Academic grade levels (1–6)                               | `id`, `level`                                                   |
| **Class**      | Class sections (e.g., 1A, 2A)                            | `id`, `name`, `capacity`, `gradeId`, `supervisorId`            |
| **Subject**    | Academic subjects (Math, Science, etc.)                   | `id`, `name`                                                    |
| **Lesson**     | Scheduled lessons (day + time)                           | `id`, `name`, `day`, `startTime`, `endTime`, `subjectId`, `classId`, `teacherId` |

### Assessment & Tracking Models

| Model          | Description                                              | Key Fields                                                      |
|----------------|----------------------------------------------------------|-----------------------------------------------------------------|
| **Exam**       | Scheduled exams                                          | `id`, `title`, `startTime`, `endTime`, `lessonId`              |
| **Assignment** | Homework & assignments                                   | `id`, `title`, `startDate`, `dueDate`, `lessonId`              |
| **Result**     | Student scores (linked to exam OR assignment)            | `id`, `score`, `studentId`, `examId?`, `assignmentId?`         |
| **Attendance** | Daily attendance records                                 | `id`, `date`, `present`, `studentId`, `lessonId`               |

### Communication Models

| Model            | Description                                            | Key Fields                                                      |
|------------------|--------------------------------------------------------|-----------------------------------------------------------------|
| **Event**        | School events (optionally class-specific)              | `id`, `title`, `description`, `startTime`, `endTime`, `classId?` |
| **Announcement** | School announcements (optionally class-specific)       | `id`, `title`, `description`, `date`, `classId?`               |

### Enums

- **`UserSex`**: `MALE`, `FEMALE`
- **`Day`**: `MONDAY`, `TUESDAY`, `WEDNESDAY`, `THURSDAY`, `FRIDAY`

### Entity Relationship Overview

```mermaid
erDiagram
    Parent ||--o Student  : "has children"
    Grade ||--o Class : "contains"
    Grade ||--o Student : "enrolled in"
    Class ||--o Student : "belongs to"
    Class ||--o Lesson : "has"
    Class ||--o Event : "class events"
    Class ||--o Announcement : "class announcements"
    Teacher ||--o Class : "supervises"
    Teacher ||--o Lesson : "teaches"
    Teacher o--o Subject : "teaches (many-to-many)"
    Subject ||--o Lesson : "has lessons"
    Lesson ||--o Exam : "has exams"
    Lesson ||--o Assignment : "has assignments"
    Lesson ||--o Attendance : "tracks"
    Student ||--o Attendance : "records"
    Student ||--o Result : "achieves"
    Exam ||--o Result : "produces"
    Assignment ||--o Result : "produces"
```

---

## Authentication & Authorization

### Authentication
- Powered by **Clerk** (`@clerk/nextjs`)
- Sign-in page uses **Clerk Elements** (`@clerk/elements`) for a custom-styled login form at the catch-all route `[[...sign-in]]`
- After login, users are redirected to their role-specific dashboard (e.g., `/admin`, `/teacher`)
- User avatar and role displayed in the navbar via `UserButton` and `currentUser()`

### Role-Based Access Control (RBAC)
Four roles: **admin**, **teacher**, **student**, **parent**

Roles are stored in Clerk's `publicMetadata.role` and enforced via:
1. **Middleware** (`src/middleware.ts`): Checks every request against a route access map and redirects unauthorized users
2. **Menu filtering** (`src/components/Menu.tsx`): Sidebar items shown/hidden based on role
3. **Server actions** (`src/lib/actions.ts`): Role checks before CRUD operations

#### Route Access Matrix

| Route                | Admin | Teacher | Student | Parent |
|----------------------|:-----:|:-------:|:-------:|:------:|
| `/admin`             | ✅    |         |         |        |
| `/teacher`           |       | ✅      |         |        |
| `/student`           |       |         | ✅      |        |
| `/parent`            |       |         |         | ✅     |
| `/list/teachers`     | ✅    | ✅      |         |        |
| `/list/students`     | ✅    | ✅      |         |        |
| `/list/parents`      | ✅    | ✅      |         |        |
| `/list/subjects`     | ✅    |         |         |        |
| `/list/classes`      | ✅    | ✅      |         |        |
| `/list/exams`        | ✅    | ✅      | ✅      | ✅     |
| `/list/assignments`  | ✅    | ✅      | ✅      | ✅     |
| `/list/results`      | ✅    | ✅      | ✅      | ✅     |
| `/list/attendance`   | ✅    | ✅      | ✅      | ✅     |
| `/list/events`       | ✅    | ✅      | ✅      | ✅     |
| `/list/announcements`| ✅    | ✅      | ✅      | ✅     |

---

## Features by Role

### Admin Dashboard (`/admin`)
- **User Count Cards**: Total count of admins, teachers, students, parents
- **Count Chart**: Male vs Female student distribution (pie chart)
- **Attendance Chart**: Weekly attendance overview (bar chart)
- **Finance Chart**: Income vs Expense trends (line chart)
- **Event Calendar**: Interactive date picker with event list
- **Announcements**: Latest school announcements

### Teacher Dashboard (`/teacher`)
- **Schedule Calendar**: Weekly lesson schedule (React Big Calendar)
- **Announcements**: Latest announcements

### Student Dashboard (`/student`)
- **Class Schedule**: Weekly timetable for the student's class
- **Event Calendar**: Upcoming events
- **Announcements**: Latest announcements

### Parent Dashboard (`/parent`)
- **Child's Schedule**: View child's weekly timetable
- **Announcements**: Latest announcements

### Data Management (List Pages)
All list pages share common features:
- **Searchable tables** with pagination (10 items per page)
- **CRUD operations** via modal forms (create, update, delete) — admin only for most entities
- **Detail pages** for students and teachers (with profile info, schedules, performance)

---

## Server Actions (CRUD)

Server actions in `src/lib/actions.ts` handle create, update, and delete operations for:

| Entity    | Create | Update | Delete | Notes                                              |
|-----------|:------:|:------:|:------:|----------------------------------------------------|
| Subject   | ✅     | ✅     | ✅     | Manages teacher-subject relationships               |
| Class     | ✅     | ✅     | ✅     | Links to grade and supervisor (teacher)             |
| Teacher   | ✅     | ✅     | ✅     | Creates Clerk user, uploads image to Cloudinary     |
| Student   | ✅     | ✅     | ✅     | Creates Clerk user, uploads image to Cloudinary     |
| Exam      | ✅     | ✅     | ✅     | Role check — only admin or teacher of the lesson    |

All actions use **Zod validation** and return standardized `{ success, error, message }` responses.

---

## Form Validation (Zod Schemas)

Five validation schemas defined in `src/lib/formValidationSchema.tsx`:

- **`subjectSchema`**: name (min 3 chars), teacher IDs array
- **`classSchema`**: name, capacity, gradeId, optional supervisorId
- **`teacherSchema`**: username, password, name, surname, email, phone, birthday, bloodType, sex, subjects
- **`studentSchema`**: Same as teacher + gradeId, classId, parentId
- **`examSchema`**: title, startTime, endTime, lessonId

---

## Seed Data

The seed script (`prisma/seed.ts`) populates the database with:
- 2 admins
- 6 grades (levels 1–6) with 6 classes (1A–6A)
- 10 subjects (Mathematics, Science, English, History, etc.)
- 15 teachers, 25 parents, 50 students
- 30 lessons, 10 exams, 10 assignments
- 10 results, 10 attendance records
- 5 events, 5 announcements

---

## UI & Design

- **Layout**: Sidebar navigation (left, responsive widths) + main content area (right) with top navbar
- **Color Palette**: Custom pastel tokens — Sky blue (`#C3EBFA`), Purple (`#CFCEFF`), Yellow (`#FAE27C`) and their lighter variants
- **Responsive**: Mobile-first design with breakpoints (`md`, `lg`, `xl`)
- **Calendar Styling**: Heavily customized React Big Calendar and react-calendar via `globals.css`
- **Images**: Served from `public/` (42 icon assets) and external sources (Pexels, Cloudinary)
- **Branding**: "In Christ is Life" with custom logo

---

## External Services Configuration

| Service     | Purpose                        | Config Location |
|-------------|--------------------------------|-----------------|
| PostgreSQL  | Primary database               | `.env` → `DATABASE_URL` |
| Clerk       | Authentication & user management | `.env` → Clerk keys |
| Cloudinary  | Image upload & hosting         | `.env` + `next.config.mjs` (allowed domains) |

---

## How to Run

```bash
# Install dependencies
npm install

# Set up environment variables
# Copy .env.example to .env and fill in:
#   - DATABASE_URL (PostgreSQL connection string)
#   - Clerk keys
#   - Cloudinary keys

# Run database migrations
npx prisma migrate dev

# Seed the database
npx prisma db seed

# Start development server
npm run dev
```

---

## Docker, Compose, and CI/CD Practical Commands

This repository is prepared for the Cloud Computing practical assignment covering Docker, simple container orchestration with Docker Compose, automated testing, and GitHub Actions.

### Verify Docker Installation

```bash
docker --version
docker compose version
docker run hello-world
```

### Run the Automated Test Locally

```bash
npm test
```

The test checks the shared health status used by the `/api/health` endpoint.

### Build the Docker Image

```bash
docker build -t school-management-system:v1 .
docker images
```

`docker build` reads the Dockerfile and creates a reusable application image.

### Run the Application Container Manually

```bash
docker run -d --name school_app_manual -p 8080:3000 school-management-system:v1
docker ps
```

After the container starts, verify the health endpoint:

```bash
curl http://localhost:8080/api/health
```

Stop and remove the manual container:

```bash
docker stop school_app_manual
docker rm school_app_manual
```

### Run with Docker Compose

```bash
docker compose up -d
docker compose ps
```

Compose starts the Next.js app and PostgreSQL database together. The app is available at:

```text
http://localhost:8080/api/health
```

Useful Compose commands:

```bash
docker compose logs app
docker compose logs postgres
docker compose down
```

### GitHub Actions

The workflow in `.github/workflows/ci.yml` runs on pushes and pull requests to `main`. It installs dependencies, runs `npm test`, and builds the Docker image.

For the required failed pipeline proof, intentionally change the expected health status in `tests/health.test.cjs`, commit and push it, then fix the test and push again.

---

## Project Status

This is a **functional school management system** with core features implemented. Areas that could be expanded include:
- **Messages page**: Menu item exists but no dedicated page implementation
- **Profile & Settings pages**: Menu items exist but not yet implemented
- **Logout**: Currently a menu link (handled by Clerk)
- **Parent dashboard**: Currently shows static data rather than fetching the actual child's schedule
- **Lesson CRUD**: List page exists but no dedicated form for creating/updating lessons
- **Announcement CRUD form**: Form component exists (`AnnouncementForm.tsx`) but server action not yet implemented
