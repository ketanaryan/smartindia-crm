# SMARTINDIA — All-in-One Enterprise CRM & Operations Kernel

[![Next.js 15](https://img.shields.io/badge/Next.js-15.5.29-black?logo=next.js)](https://nextjs.org/)
[![Prisma 6](https://img.shields.io/badge/Prisma-6.19-2D3748?logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql)](https://www.postgresql.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/TailwindCSS-v4-38B2AC?logo=tailwindcss)](https://tailwindcss.com/)
[![Docker Standalone](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker)](https://www.docker.com/)
[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-red.svg)](#)

> **Unified Enterprise Operations Engine** connecting Inbound Lead Generation (Meta Ads Graph API v19), Opportunity Pipeline, Project Delivery & Sprint Tracking, Dual-Channel In-App Messaging, HR & Exception Attendance, Finance & GST e-Invoicing, and Multi-Tenant Client Self-Service Portal in a zero-re-entry workflow.

---

## 🏛️ System Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                        SMARTINDIA Next.js 15 App                       │
├──────────────────┬───────────────────┬─────────────────────────────────┤
│ Executive HQ     │ Sales & Leads     │ Delivery & Tasks                │
│ • Real-time KPIs │ • Meta Webhooks   │ • Sprints & Milestones          │
│ • Bézier Graphs  │ • Kanban Pipeline │ • Dual Chat (Internal / Client) │
│ • Funnel Engine  │ • 1-Click Convert │ • Final Invoice Lock            │
├──────────────────┼───────────────────┼─────────────────────────────────┤
│ HR & Attendance  │ Finance & Billing │ Client Portal                   │
│ • Daily Kiosk    │ • GST Invoicing   │ • Milestone Approvals           │
│ • Leave Approval │ • Bank Receipts   │ • Isolated Deliverables         │
│ • Team Directory │ • Dunning (WA)    │ • Direct Project Messenger      │
└──────────────────┴───────────────────┴─────────────────────────────────┘
                                   │
              ┌────────────────────┴────────────────────┐
              │  Prisma ORM 6.19 (PostgreSQL Database)  │
              └─────────────────────────────────────────┘
```

---

## 🚀 Key Modules & Functional Highlights

### 1. Dedicated Role-Based Authentication & Access Control (RBAC)
- **7 Seeded PostgreSQL Roles with Instant 1-Click Sign-In**:
  - `Super Admin` (`admin@crm.local` / `Admin@123`): Complete administrative command across all 8 modules.
  - `Sales Lead` (`ananya@smartindia.internal` / `Password@123`): Quotas, Meta Ads telemetry & opportunity conversions.
  - `Project Manager` (`sameer@smartindia.internal` / `Password@123`): Sprint backlog, milestone sign-offs & task allocation.
  - `Lead Developer` (`amitav@smartindia.internal` / `Password@123`): Engineering tickets, work logs & code reviews.
  - `HR Manager` (`nidhi@smartindia.internal` / `Password@123`): Attendance exception kiosk & leave request approvals.
  - `Finance Officer` (`kavita@smartindia.internal` / `Password@123`): Tax invoices, payment reconciliation & GST registers.
  - `Client Portal` (`rajesh@singhanialogistics.com` / `Client@123`): Secure external portal for deliverables and milestone acceptance.
- **Strict Tenant Isolation**: Client users are restricted exclusively to their active projects and external chat channels; internal team chats, HR data, and competitor accounts are strictly blocked.

### 2. Top 1% Interactive Analytics & Graph Engine
- **Revenue Billing vs. Cashflow Velocity**:
  - Multi-mode switcher: **Grouped Bars**, **Smooth Bézier Trend Area**, and **Cumulative Growth Trajectory**.
  - Interactive hover crosshairs and glassmorphism inspection cards with MoM delta, realization %, and top-deal attribution.
  - 4-metric summary strip: Invoiced Total, Verified Collections, Outstanding Receivables, and Target Efficiency.
- **Lead Acquisition Mix Donut**:
  - Multi-segment SVG Donut with dynamic center callout and slice hover synchronization.
  - Volume vs. Revenue toggle with Cost Per Lead (CPL) and channel conversion metrics.
  - Real-time webhook ingestion status pill (`200 OK · 0.18s latency`).
- **Full-Funnel Deal Stage Velocity**:
  - 5-stage pipeline throughput and drop-off visualizer with average cycle time per stage and benchmark comparison.

### 3. Meta Ads API & Inbound Opportunity Pipeline
- Automated deduplication using unique Meta `leadgen_id` indexes.
- Visual dynamic field mapper mapping raw webhook payloads directly into CRM records.
- 1-click **Convert Won Opportunity to Client & Project** transferring all notes, requirements, and budget without re-entry.

### 4. Operations, Tasks & Milestone Completion Lock
- Engineering sprint board with `Pending`, `In Progress`, `Review`, and `Completed` stages.
- Idempotent Project Completion Lock: Automatically generates the final invoice only if there is an outstanding balance and marks `finalInvoiceGenerated: true`.

### 5. Dual-Channel Messaging
- Internal Team Room (strictly `isClientVisible: false`).
- Client Project Stream (shared with client stakeholder for sign-offs and feedback).

### 6. Finance, Invoicing & GST Compliance
- GST-compliant invoice generator (CGST 9% + SGST 9% or IGST 18%, SAC `998314`).
- Partial/full payment recording with receipt generation.
- Automated WhatsApp payment dunning triggers.

---

## 🛠️ Getting Started (Local Development)

### Prerequisites
- Node.js 20+
- PostgreSQL database

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/ketanaryan/smartindia-crm.git
   cd smartindia-crm
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to `.env` and fill in your PostgreSQL connection string:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/smartindia_crm?sslmode=disable"
   NEXTAUTH_SECRET="your-secure-random-secret"
   NEXTAUTH_URL="http://localhost:3000"
   ```

4. **Run Database Migrations & Seed**:
   ```bash
   npx prisma db push
   npm run prisma:seed
   ```

5. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🐳 Docker & Coolify Production Deployment

The project includes a production multi-stage `Dockerfile` leveraging Next.js `output: "standalone"` for minimal container footprints (~120MB).

### Build & Run Container:
```bash
docker build -t smartindia-crm .
docker run -p 3000:3000 --env-file .env smartindia-crm
```

### Production Build:
```bash
npm run build
node .next/standalone/server.js
```

---

## 🔑 Default Seeded Accounts

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@crm.local` | `Admin@123` | Executive HQ, Full Company Access |
| **Sales Lead** | `ananya@smartindia.internal` | `Password@123` | Leads, Meta Ads, Pipeline |
| **Project Manager**| `sameer@smartindia.internal` | `Password@123` | Projects, Sprints, Deliverables |
| **Developer** | `amitav@smartindia.internal` | `Password@123` | Assigned Tasks, Engineering |
| **HR Manager** | `nidhi@smartindia.internal` | `Password@123` | Staff Directory, Attendance, Leaves |
| **Finance Officer**| `kavita@smartindia.internal` | `Password@123` | Invoices, Quotations, Payments |
| **Client Portal** | `rajesh@singhanialogistics.com`| `Client@123` | Singhania Logistics Deliverables |

---

## 📄 Documentation

Full architectural specifications and requirement documents are available in the [`docs/`](./docs) folder:
- [All in One CRM Requirements (PDF)](./docs/All_in_One_CRM_Requirements.pdf)
- [Technical Architecture Specification (PDF)](./docs/Technical_Architecture_Specification.pdf)

---

## 📜 License
Proprietary — SmartIndia Enterprises © 2026. All Rights Reserved.
