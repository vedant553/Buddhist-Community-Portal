# BAP Vidarbha Help Association Society — Official Website & Admin Portal

Full-stack **Next.js (App Router, TypeScript) + PostgreSQL (Prisma) + Tailwind CSS** application for the **Buddhist Ambedkarait People's Vidarbha Help Association Society**.

## Key Implemented Capabilities

1. **Bilingual Public Website (Marathi & English)**
   - **Civic Institutional & Dignified** design system (`#0F294A` Civic Navy, `#1D4ED8` Ambedkarite Blue, restrained `#C98A1A` Dhamma Gold, 24-Spoked Ashoka Dharmachakra watermarks, subtle Panchsheel ribbon, and contextual Dr. B. R. Ambedkar quotes).
   - Pages: Home (10-section Blueprint layout), About Us (with CMS-configurable legal/registration placeholders), Our Work (6 Mission Pillars), Education & Careers (verified links + report listing), Get Help (confidential welfare referral form), Join Us (Membership + UPI + Certificate download), Volunteer, Programmes & Events (with separate comms/photo consents), Resources & Notice Archive, Transparency Centre, Contact & Grievance, and Legal/DPDP notices.
2. **Membership Eligibility, ₹1,000 / ₹600 Pricing & 2-Step Verification**
   - **Eligibility:** Indian citizen + Buddhist or Mahar, with mandatory self-declaration, DPDP consent, Code of Conduct, and private Caste Certificate upload (`PDF`/`JPG`/`PNG`, stored outside `public/`).
   - **Step 1 (Office-Bearer / Approver):** Reviews eligibility & private Caste Certificate before unlocking UPI payment (no auto-approval).
   - **Step 2 (Finance Reviewer):** Reconciles applicant's submitted **UPI Reference (UTR)** for **₹1,000 (Year 1)** or **₹600 (Year 2+ & lapsed returning renewals)** and triggers official **Membership ID, Receipt, and printable A4 PDF Membership Certificate**.
3. **Role-Based Admin Portal & Excel (`.xlsx`) Engine**
   - 7 isolated RBAC roles: `SUPER_ADMIN`, `APPROVER`, `FINANCE_REVIEWER`, `WEBSITE_COORDINATOR`, `CONTENT_EDITOR`, `PROGRAMME_COORDINATOR`, `WELFARE_CASEWORKER`.
   - Spreadsheet-style data tables with live District/Category/Status filters and one-click formatted **`.xlsx` workbook exports** (`ExcelJS`).

## Local Setup

1. Configure `.env` from `.env.example` (PostgreSQL `DATABASE_URL` and `AUTH_SESSION_SECRET`).
2. Push schema and seed initial data:
   ```bash
   pnpm exec prisma generate
   pnpm exec prisma db push
   pnpm run db:seed
   ```
3. Run tests, lint, and development server:
   ```bash
   pnpm run test
   pnpm run lint
   pnpm run dev
   ```

## Seeded Admin Accounts (Development / Staging)

All seeded roles share the dev password `BapAdmin@2026!` (change and enable MFA before production):
- `approver@bapvidarbha.org` (`APPROVER` — Caste Certificate & Eligibility review)
- `finance@bapvidarbha.org` (`FINANCE_REVIEWER` — UPI UTR verification & PDF Certificate issuance)
- `superadmin@bapvidarbha.org` (`SUPER_ADMIN` — Full portal, Settings & Audit trail)
- `coordinator@bapvidarbha.org` (`WEBSITE_COORDINATOR`)
- `caseworker@bapvidarbha.org` (`WELFARE_CASEWORKER` — Isolated Beneficiary Help Cases)
- `programme@bapvidarbha.org` (`PROGRAMME_COORDINATOR`)
- `editor@bapvidarbha.org` (`CONTENT_EDITOR`)
