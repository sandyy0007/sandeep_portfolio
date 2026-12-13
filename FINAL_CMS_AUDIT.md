# Final Security & Reliability Audit Report

**Project:** Sandeep Engineering Portfolio — Database-Free GitHub-Backed CMS  
**Repository:** `sandyy0007/sandeep_portfolio` (`main`)  
**Date:** 2026-12-13  

---

## 1. Security Audit

| Area | Status | Findings & Controls |
| :--- | :--- | :--- |
| **Admin API Authorization** | **PASS** | Every route under `/api/admin/**` and `/api/auth/change-password` independently calls `requireAdmin()` and returns `401 Unauthorized` when unauthenticated. `/cms-internal/(protected)/layout.tsx` also enforces `getAdminSession()` server-side. |
| **Session Security** | **PASS** | Sessions are HMAC-SHA256 signed with a key derived from `SESSION_SECRET` + `ADMIN_PASSWORD_HASH` (`deriveSessionSigningKey`). Updating `ADMIN_PASSWORD_HASH` automatically invalidates all prior sessions. Cookies use `httpOnly: true`, `sameSite: "lax"`, `secure: true` in production, and 24-hour expiration. |
| **CSRF & Origin Validation** | **PASS (Hardened)** | All mutating routes (`POST`, `PUT`, `DELETE`) call `verifySameOrigin(request)`. Hardened during audit to explicitly reject `Origin: null` and check `Referer` host when `Origin` is absent. |
| **Secret & Token Isolation** | **PASS** | `GITHUB_TOKEN`, `ADMIN_PASSWORD_HASH`, and `SESSION_SECRET` are read strictly in server-side modules. Zero `NEXT_PUBLIC_*` secrets exist; no hashes or tokens are returned by any API or logged. |
| **Path Traversal Protection** | **PASS (Hardened)** | Added `assertSafeContentFilename` (strictly `^[a-z0-9-]+\.json$`) and `assertSafeUploadPath` (strictly `^public\/uploads\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9._-]+$`, blocking `..` and `//`) in `src/lib/github-storage.ts`. |
| **Upload Validation** | **PASS (Hardened)** | Added extension-to-MIME matching and magic-byte header verification (`validateUploadContent`: PNG, JPEG, GIF, WebP, `%PDF-`) plus SVG script/event-handler blocking (`<script`, `<foreignObject`, `on*=`, `javascript:`), alongside the 10 MB size cap. |
| **XSS Protection** | **PASS (Hardened)** | No `dangerouslySetInnerHTML` is used for CMS content. Added `isSafeHttpOrRelativeUrl` in `src/lib/validation.ts` to reject `javascript:`, `data:`, and `vbscript:` URLs across project, experience, certification, achievement, and research schemas, plus CSS `url(...)` sanitization in `HeroSection.tsx`. |
| **Rate Limiting** | **PASS (Documented)** | Two-layer database-free protection: HMAC-signed HTTP-only attempt-tracking cookie (`sp_rl`) + per-instance in-memory sliding window (`5` failures → `15`-minute lockout). |

---

## 2. GitHub Storage Audit

- **Concurrent Updates & SHA Conflicts:** `writeContentJson()` fetches the latest file `sha`, commits via `PUT /repos/sandyy0007/sandeep_portfolio/contents/content/...`, and automatically refetches `sha` and retries once on `409 Conflict`. Verified via unit test.
- **API Errors, Rate Limits & Network Failures:** Failed reads/writes throw descriptive errors and return `503` without mutating the local filesystem or corrupting content.
- **Cache Invalidation:** All successful CMS mutations call `revalidatePortfolio()` (`revalidateTag("portfolio")` + `revalidatePath("/")`).
- **Repository & Branch Restriction:** All GitHub API requests are restricted to `GITHUB_OWNER` (`sandyy0007`), `GITHUB_REPO` (`sandeep_portfolio`), and `GITHUB_BRANCH` (`main`).

---

## 3. Dependency & Repository Audit

- **Obsolete Database/S3 Removal:** Uninstalled `prisma`, `@prisma/client`, and `@aws-sdk/client-s3`. Deleted `prisma/`, `src/lib/prisma.ts`, `src/lib/storage.ts`, `src/lib/cms-crud.ts`, `src/lib/audit.ts`, and `scripts/init-admin.ts`.
- **Residual Reference Scan:** `Select-String` across `src/` confirmed zero database/S3 code references (only portfolio skill/project descriptions in `src/data/projects.ts`, `src/data/skills.ts`, and `SkillsSection.tsx`).
- **Git Exclusions:** `.gitignore` excludes `node_modules/`, `.next/`, `.env`, `.env.local`, and `.env*.local`. No secrets are staged or tracked.
- **Structured JSON Integrity:** All 11 `content/*.json` files exist, parse cleanly, and preserve all original portfolio data.

---

## 4. Remaining Risks & Limitations

1. **Serverless Rate Limiting Scope:** Because no external database or Redis is used, bots that strip cookies across cold/different Vercel serverless instances are only limited per warm instance.
2. **Option A Password Rotation:** Generating a new password hash in **Password & Security** does not take effect until you manually update `ADMIN_PASSWORD_HASH` in Vercel Environment Variables and redeploy.
3. **Live GitHub E2E Execution:** Live GitHub commits and media uploads require `GITHUB_TOKEN`, `ADMIN_PASSWORD_HASH`, and `SESSION_SECRET` to be configured in `.env.local` / Vercel.

---

## 5. Changed & Added Files

- **Modified:** `next.config.ts`, `package.json`, `package-lock.json`, `src/app/page.tsx`, `src/components/layout/Footer.tsx`, `src/components/layout/Navbar.tsx`, `src/components/sections/*`, `src/components/projects/ProjectsSection.tsx`, `src/components/certificates/EvidenceGallerySection.tsx`, `src/components/achievements/AchievementsSection.tsx`, `src/components/research/ResearchSection.tsx`.
- **Added:** `.env.example`, `vitest.config.ts`, `content/*.json` (11 files), `scripts/migrate-content.ts`, `scripts/hash-password.ts`, `src/middleware.ts`, `src/types/cms.ts`, `src/lib/*`, `src/app/api/*`, `src/app/cms-internal/*`, `src/components/admin/*`, `src/components/sections/CustomSectionRenderer.tsx`, `src/components/ui/CustomFieldsDisplay.tsx`, `tests/cms-security.test.ts`, `tests/github-storage-audit.test.ts`.

---

## 6. Verification Results

- **`npm test` (`vitest run`):** **15/15 tests passed** across `tests/cms-security.test.ts` (10) and `tests/github-storage-audit.test.ts` (5).
- **`npm run typecheck` (`tsc --noEmit`):** **0 errors**.
- **`npm run build` (`next build`):** **Passed** (`15/15` pages, all API routes, and middleware compiled cleanly).
