# VitalDrop — Blood Donation Application (Client)

VitalDrop connects blood donors, recipients, volunteers, and administrators across Bangladesh through a fast, responsive, and accessible web application.

- **Live Client URL:** https://vital-dropp.vercel.app
- **Live Server API URL:** https://vital-drop-server.vercel.app

## Purpose
Finding verified, eligible blood donors during an emergency is often stressful and slow. VitalDrop streamlines donor discovery by blood group and Bangladesh location (District & Upazila), provides structured donation request tracking with strict status workflows, role-based dashboards, community funding, and AI-powered blood donation guidance.

## Key Features
- **Authentication & Role-Based Access:** Email and password authentication via Better Auth + MongoDB adapter + JWT plugin with reload-safe protected routes. Roles: `donor`, `volunteer`, and `admin`.
- **Donor Registration & Geocode Cascade:** Registration with ImgBB avatar upload and cascading Bangladesh District → Upazila selectors.
- **Public Donor Search (`/search`):** Starts empty by default; filter active donors by blood group, district, and upazila with 90-day cooldown eligibility badges and **vector PDF export** (`jspdf` + `jspdf-autotable`).
- **Donation Requests Workflow:** Public pending requests directory (`/donation-requests`), private full-details view with Donate confirmation modal (`/donation-requests/[id]`), and phone-number privacy gating.
- **Responsive Sidebar-Only Dashboard (`/dashboard`):**
  - **Donor:** Welcome banner, up to 3 recent requests, full **My Donation Requests** page with status filters & pagination, Create/Edit/Delete requests, and Profile editing with 90-day cooldown tracking & availability toggle.
  - **Volunteer:** Dashboard KPIs, Daily/Weekly/Monthly **Recharts** analytics, and All Blood Donation Requests (`statusOnly` mode — status updates only).
  - **Admin:** Full user management (Block/Unblock, Make Volunteer, Make Admin), full request management, KPI cards, and Daily/Weekly/Monthly **Recharts** analytics.
- **Funding (`/funding`):** Private community funding page supporting **both SSLCommerz and Stripe Checkout** with idempotent server-side verification and funding history table.
- **AI Blood Donation Chatbot:** Floating assistant widget across public and dashboard pages answering eligibility, preparation, process, and aftercare questions with a mandatory medical-advice disclaimer.
- **UI/UX & Polish:** Framer Motion animations, equal-height cards, custom `404` & error boundaries, skeleton loaders, and responsive mobile drawers.

## Tech Stack & Key npm Packages
- `next` (App Router, TypeScript) & `react`
- `tailwindcss` v4 & `shadcn/ui` (Base UI variant)
- `better-auth` & `mongodb`
- `recharts` (Admin/Volunteer donation request charts)
- `framer-motion` (animations)
- `jspdf` & `jspdf-autotable` (donor search PDF export)
- `lucide-react` (icons)

## Environment Variables (`.env.local` — keys only)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=
DB_NAME=vitaldrop
NEXT_PUBLIC_IMGBB_API_KEY=
```

## Local Development
```powershell
npm install
npm run dev
```

## Production Build
```powershell
npx tsc --noEmit; npm run build
npm start
```