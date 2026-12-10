# Authentication, RBAC & Protected Frontend Route Specification

## 1. Authentication API Endpoints (`/api/auth` & `/api/v1/auth`)

| Method | Endpoint | Rate Limited | Auth Required | Purpose |
| :--- | :--- | :---: | :---: | :--- |
| `POST` | `/api/auth/register` | Yes | Public | Registers an `author` account (ignores any client-supplied role), sends verification email, sets `jms_refresh_token` (`HttpOnly`) & `jms_csrf_token` cookies, returns `{ user, accessToken }`. |
| `POST` | `/api/auth/login` | Yes | Public | Authenticates active account (`bcrypt`), sets `HttpOnly` refresh + CSRF cookies, returns `{ user, accessToken }`. |
| `POST` | `/api/auth/refresh` | Yes | Refresh Cookie + CSRF | Rotates refresh token atomically with reuse detection; returns `{ user, accessToken }`. |
| `POST` | `/api/auth/logout` | No | Refresh Cookie + CSRF | Revokes active refresh session in MongoDB and clears auth cookies. |
| `GET` | `/api/auth/me` | No | `Bearer <accessToken>` | Returns the authenticated `user` profile (never includes `passwordHash` or token hashes). |
| `POST` | `/api/auth/forgot-password` | Yes | Public | Dispatches a 30-minute single-use password reset token via email. Always returns generic `200` to prevent email enumeration. |
| `POST` | `/api/auth/reset-password` | Yes | Public | Validates reset token, updates password hash, increments `tokenVersion`, and revokes all refresh sessions. |
| `POST` | `/api/auth/change-password` | No | `Bearer <accessToken>` | Verifies `currentPassword`, sets `newPassword`, increments `tokenVersion`, revokes all refresh sessions. |
| `POST` | `/api/auth/verify-email` | Yes | Public | Verifies email verification token and marks `emailVerified: true`. |
| `POST` | `/api/auth/resend-verification` | Yes | Public | Issues a fresh 24-hour verification token via email if account is unverified. |

---

## 2. Token, Cookie & CSRF Architecture

- **Access Token (JWT):** Short-lived (`15m`), signed with `JWT_ACCESS_SECRET`, sent in `Authorization: Bearer <accessToken>` header and stored strictly in React memory (`AuthContext` / Axios interceptor) — never `localStorage`.
- **Refresh Token:** Opaque 48-byte random token, stored as a SHA-256 hash in the `RefreshToken` collection with TTL expiration, delivered in an `HttpOnly` cookie (`jms_refresh_token`) scoped to `/api`.
  - Production defaults: `httpOnly: true`, `secure: true`, `sameSite: 'strict'` (configurable via `COOKIE_SAME_SITE=none` when frontend and backend are hosted on separate domains over HTTPS).
- **CSRF Defense:** On `register`, `login`, and `refresh`, the API issues a readable `jms_csrf_token` cookie. State-changing cookie routes (`/auth/refresh` and `/auth/logout`) validate:
  1. `Origin` header (when present) matches `CORS_ORIGINS`.
  2. `X-CSRF-Token` request header matches `jms_csrf_token` cookie via `crypto.timingSafeEqual`.

---

## 3. Protected Frontend Route Requirements

Frontend route guards must enforce authentication and role authorization before rendering any portal view:

1. **Session Hydration (`AuthContext`):**
   - On initial app mount, call `POST /api/auth/refresh` (with `withCredentials: true` and `X-CSRF-Token` read from `jms_csrf_token` cookie).
   - While hydrating, render a full-screen loading indicator so protected routes do not flash or prematurely redirect.
2. **Axios Response Interceptor (`401` Silent Refresh):**
   - On `401 Unauthorized` from a protected API call (excluding `/auth/login` and `/auth/refresh`), call `POST /api/auth/refresh` once, store the new `accessToken` in memory, and replay the original request. If refresh fails, clear session state and redirect to `/login`.
3. **Route Guards:**
   - `<ProtectedRoute />`: Redirects unauthenticated visitors to `/login?redirect=<currentPath>`.
   - `<RoleGuard allowedRoles={[...]} />`: Verifies `user.role` is included in `allowedRoles`; otherwise renders a `403 Access Denied` view or redirects to `ROLE_PORTAL_HOME[user.role]`.

### Portal Route Access Matrix
| Frontend Route Prefix | Allowed Roles | Redirect If Unauthenticated | Unauthorized Behavior |
| :--- | :--- | :--- | :--- |
| `/author/*` | `author`, `super_admin` | `/login` | `403` / redirect to user's portal |
| `/reviewer/*` | `reviewer`, `super_admin` | `/login` | `403` / redirect to user's portal |
| `/editor/*` | `editor`, `editor_in_chief`, `super_admin` | `/login` | `403` / redirect to user's portal |
| `/admin/*` | `super_admin` | `/login` | `403` / redirect to user's portal |
| `/profile` / `/change-password` | All 5 authenticated roles | `/login` | — |
