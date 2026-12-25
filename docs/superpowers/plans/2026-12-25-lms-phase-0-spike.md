# LMS phase 0: local Moodle spike

**Goal:** Prove that Moodle 5.3 LTS and the five plugins do what the design needs, before a server is rented.

**Spec:** `docs/superpowers/specs/2026-12-25-lms-moodle-design.md`

**Architecture:** A throwaway Docker Compose project outside this repository: Moodle on
`http://localhost:8090`, its own PostgreSQL 17, and Mailpit to catch mail. Nothing here is
reused in production. Only the findings are committed.

## Constraints

- Fake people only (`example.com` addresses). Mollie **test** key only, never printed.
- Do not touch the `samenzin-postgres` container or its database.
- `auth_userkey` maps on `idnumber`, value `member-<id>`; key lifetime 60 seconds.
- A failed check is a finding, not something to patch around in plugin code.

## Tasks

- [x] **1. Install.** Moodle v5.3.2 with `auth_userkey`, `paygw_mollie`, `enrol_gwpayments`,
      `mod_customcert` (5.3 branch) and `mod_attendance` (5.3 branch).
      Pass: the CLI install and upgrade finish without errors and all five are listed.
- [x] **2. SSO.** A web service token limited to the functions the site needs.
      Pass: first call creates the account and the link signs in; second call reuses the same
      account; a used link and an expired link are refused; an e-mail address that already
      exists is refused and not linked; an account without `idnumber` cannot be reached; the
      token cannot call other functions; deleting the account works.
- [x] **3. Teaching.** Course with groups, quiz, H5P, attendance and certificate, in Dutch.
      Pass: quiz and H5P scores reach the gradebook; a student cannot read another student's
      grades; a teacher cannot open another course; the certificate downloads as a pdf.
- [x] **4. Payment.** Paid enrolment through Mollie in test mode.
      Pass: a paid payment enrols; a cancelled one does not. Record whether a public webhook
      address is required.
- [x] **5. Findings.** Write `docs/superpowers/specs/2026-12-25-lms-phase-0-findings.md` with
      the result per check and a version recommendation, update `PROGRESS.md`, remove the
      containers and volumes this spike created.
