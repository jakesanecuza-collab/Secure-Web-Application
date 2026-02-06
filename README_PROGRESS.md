## Project Progress Summary

### What features are already working

- **User registration & login**
  - New users can register with validation (name, email, strong password, confirm password).
  - Login is a 2‑step flow: password check then OTP verification.
- **Password hashing (security)**
  - All passwords are hashed with `bcryptjs` before saving to the database.
  - Passwords are never stored or compared in plain text.
- **Role-based access (Admin / User)**
  - Roles are stored in the `users` table and in the session.
  - Admin-only route `/admin` is protected by role middleware.
- **Protected routes / session handling**
  - `/dashboard` and `/admin` cannot be accessed directly without logging in.
  - If a user is not logged in, they are redirected to `/login` with a flash message.
- **OTP / 2FA**
  - After correct password, a 6‑digit OTP is generated and stored in the session.
  - OTP is required and validated before the user session is created.
- **Input validation & security**
  - `express-validator` is used to validate and sanitize registration, login, and OTP inputs.
  - All database queries use parameterized `?` placeholders to prevent SQL injection.
  - EJS + escaping + Helmet/CSP are used to reduce XSS risk.
- **UI & CSS**
  - Responsive login, registration, OTP, dashboard, and admin pages with a consistent dark theme.
- **Documentation**
  - Main `README.md` (framework, setup, test accounts).
  - `DEMO_GUIDE.md` (detailed security explanation for defense).
  - `QUICK_REFERENCE.md` (short script/checklist for presentation).

### What still needs to be done / could be improved

- **More detailed auditing**
  - Optional: add logs/audit table for logins or failed logins.
- **Email/SMS integration (OTP)**
  - Currently OTP is shown in the server console for demo.
  - Future work: send OTP via email or SMS.
- **More roles / permissions**
  - Right now only `admin` and `user` roles are used.
  - Could add granular permissions (e.g., editor, auditor).
- **Additional input validation**
  - Add more custom validation for edge cases (e.g., password reuse checks).
- **Production hardening**
  - Force HTTPS and `secure` cookies in production.
  - Move secrets to a more secure secrets manager.

### Who did what

- **Castrodes**
  - Led backend design around users, roles, and protected resources.
  - Designed and refined the database schema (`users` table, roles, indexes) and test data.
  - Implemented and tested protected routes for `/dashboard` and `/admin`, including middleware flow.
  - Helped debug database connection issues and verified that bcrypt hashes and roles are stored and read correctly from MySQL.
  - Participated in security review of the login/OTP flow and role checks against the project rubric.
- **Suday**
  - Focused on backend security implementation:
    - Password hashing with bcrypt.
    - OTP / 2FA flow and session handling.
    - Input validation and SQL injection protection.
- **Azucenas**
  - Led frontend and overall project integration:
    - Designed and implemented the UI/UX for login, registration, OTP, dashboard, and admin pages (EJS + CSS).
    - Set up project structure, environment configuration (`.env`, database config), and npm dependencies.
    - Wrote and organized documentation (`README.md`, `DEMO_GUIDE.md`, `QUICK_REFERENCE.md`, `README_PROGRESS.md`).
    - Drove end‑to‑end testing of the full login → OTP → dashboard/admin flow and fixed integration issues between backend, database, and views.
    - Coordinated team tasks and helped align security features with the project requirements/rubric.

> This progress README is intended as a quick status + responsibility overview to support the group presentation and live demo.

