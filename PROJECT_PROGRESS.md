# Project Progress — Academic Journal Management System

## Current Scope: Version 1 (MVP)

### Completed Features (Version 1 MVP)

#### 1. Public-Facing Academic Journal Website (`frontend/`)
- Responsive scholarly design (white/slate surfaces, deep navy `#0F2342`, gold/teal accents, `Libre Baskerville` + `Inter`).
- Header with dropdown navigation, mobile drawer, Demo Portals menu, and Admin Login / Dashboard shortcut.
- Public Pages:
  - Home (11 sections + "From the Desk of Editor-in-Chief" scholar banner + Journal Details sidebar connected to live APIs)
  - About Journal, Aims and Scope, Author Guidelines, Publication Ethics, Peer Review Policy, Copyright Policy, Open Access Policy
  - Editorial Board, Reviewers Board, Executive Team (navy scholar portrait cards with circular avatars, search & pagination)
  - Current Issue (displays published documents marked `isCurrentIssue: true`)
  - Archives (groups published documents by `publicationYear` with search, year filter & pagination)
  - Article Details (abstract, authors, copy citation, PDF preview modal & download)
  - FAQ (searchable & categorized accordion)
  - Contact Us (React Hook Form validated enquiry submission to `POST /api/v1/enquiries`)

#### 2. Admin Authentication & Protected Document Dashboard
- **Admin Login / Logout** (`POST /api/auth/login`, `POST /api/auth/logout`, silent refresh with CSRF protection, protected `/admin` route via `ProtectedRoute` + `super_admin` check).
- **Backend Document API** (`backend/src/models/Document.js`, `pdfUploadMiddleware.js`, `document.service.js`, `document.controller.js`, `document.routes.js`):
  - PDF upload via `multer` with `.pdf` MIME/extension check, 20 MB limit, and `%PDF-` magic-byte verification.
  - Private file storage (`backend/storage/documents/`) — unpublished documents are never exposed publicly (`404` on public endpoints).
  - Publish / Unpublish (`PATCH /api/admin/documents/:id/publish` & `/unpublish`), Current Issue toggle, Delete (removes DB record + file on disk), Admin Preview & Download, Search/Filter, and Dashboard Statistics (`GET /api/admin/documents/stats`).
  - Demo data seeding (`npm run seed:demo` & automatic local dev MongoDB bootstrap when `MONGODB_URI` is unset) with sample scholar portraits (`/demo-avatars/scholar-*.svg`), CMS sections, FAQs, announcements, and sample PDF documents.
- **Admin Dashboard UI** (`frontend/src/pages/admin/AdminDashboardPage.jsx`):
  - Stats overview cards, PDF upload form, search/status/year filters, document table with Preview modal, Download, Publish/Unpublish toggle, Current Issue toggle, and Delete confirmation modal.

#### 3. Demo Mode Interfaces (Sample Data Only, Zero Backend Mutations)
- Clearly labeled **`DEMO MODE`** interfaces with simulated interaction notifications:
  - Author Portal & Manuscript Submission (`/demo/author`)
  - Reviewer Portal & Peer Review Workflow (`/demo/reviewer`)
  - Editor Portal, Reviewer Assignment, Editorial Analytics & Advanced Notifications (`/demo/editor`)

#### 4. Automated Verification
- Backend test suite (`backend/tests/`): `24/24` tests passing across 5 suites (Health, 12 Mongoose Models, Auth/JWT/CSRF/RBAC Security, Database Transactions, and Version 1 Document Upload/Publish/Download/Delete + Demo Data Seeding).
- Frontend production build (`vite build`): passing cleanly.

---

### Deferred to Version 2 (Do Not Implement Until Requested)
- Live Author Registration, Author Portal & Multi-Step Manuscript Submission UI
- Live Reviewer Assignment, Invitations & Double-Blind Review Submission UI
- Live Editor / Editor-in-Chief Decision & Production Issue Workflow UI
- Private Cloud Object Storage (S3/R2 signed URLs) replacing local disk PDF storage
- Live Admin CMS editors for Pages, Boards, FAQs & Announcements
