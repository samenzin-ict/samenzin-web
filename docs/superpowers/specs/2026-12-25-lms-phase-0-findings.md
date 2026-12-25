# LMS phase 0: findings

25 December 2026. Local throwaway install, fake people, Mollie test mode.
Design: `2026-12-25-lms-moodle-design.md`. Plan: `../plans/2026-12-25-lms-phase-0-spike.md`.

**Recommendation: build on Moodle 5.3 LTS.** Sign-in, teaching and certificates work. Paid
courses must not go live until the payment problem below has a safety net.

Tested versions: Moodle 5.3.2 (build 20261207), PHP 8.4, PostgreSQL 17, `auth_userkey`
2025120302, `paygw_mollie` 2026120400, `enrol_gwpayments` 2026120400, `mod_customcert`
2026100510, `mod_attendance` 2026111201.

## Results

| Check | Result |
|---|---|
| Moodle and five plugins install on 5.3.2 | Pass |
| SSO creates the account, and later reuses the same one | Pass |
| Used link, expired link | Refused |
| E-mail address or username that already exists; empty `idnumber` | Refused, nothing linked |
| Token calling a function outside its service | Refused |
| Deleting an account through the token | Pass, its open session ends too; a site administrator cannot be deleted |
| Quiz and H5P scores in the gradebook | Pass (10/10 and 100/100) |
| Student reading another student's grades or the full report | Refused |
| Teacher opening another course | Sent to the enrolment page |
| Taking attendance | Pass |
| Certificate | Pass, a one-page pdf. The Dutch text and layout are not designed yet |
| Paid Mollie test payment enrols, cancelled one does not | Pass |
| Same payment confirmed again later | No second enrolment or payment record |

## Problems found

### 1. A paid student can end up without the course (`paygw_mollie`)

`mollie_helper::synchronize_status()` stores the status `paid` before it enrols the student.
We made the enrolment fail once with a database error. The webhook answered 406, but the
retry answered 200 and did nothing, because the status was already `paid`. The scheduled
task of `enrol_gwpayments` did not repair it either. The student had paid and stayed out.

Four simultaneous confirmations of one payment also wrote four payment records (one
enrolment). Mollie charges once, but Moodle's own payment report is then wrong: use
Mollie's figures for the accounts.

Proposal: report both to Sebsoft, and add a daily read-only check on our server that mails
the administrators about any `paid` record without an enrolment.

### 2. Moodle loads MathJax from `cdn.jsdelivr.net`

This sends each visitor's IP address to a third party. Switching the MathJax filter off
removed the only external script on the course page we checked. Do this in phase 2.

### 3. Mollie needs a public address

Mollie refuses a payment whose webhook address it cannot reach, so payments cannot be tested
end to end on localhost. Repeat the test on the real server.

### 4. The Dutch translation of the plugins is incomplete

Translated strings: `enrol_gwpayments` 124 of 127, `mod_attendance` 487 of 579,
`paygw_mollie` 44 of 57, `mod_customcert` 171 of 272, `auth_userkey` 0 of 28. The rest shows
in English. Translate what students and teachers see in phase 2.

### 5. `auth_userkey` does not declare support for 5.3

It passed every check here, but its maintainer promises nothing beyond 5.0. Repeat the SSO
checks before every Moodle upgrade.

## Not tested

- Sign-up by an outside student with e-mail confirmation.
- The payment button and return page in a browser, and a webhook sent by Mollie itself. We
  completed the checkout at Mollie, then called the webhook address ourselves.
- H5P answered by hand in a browser: the score was submitted through Moodle's own function.
- Accessibility, phone layout, load, backup and restore. These belong to phases 1 and 2.
