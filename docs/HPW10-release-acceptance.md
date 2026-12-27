# HPW10 — Controlled release acceptance

The public site remains live with contact and interest collection closed. The revised phone and required role fields are covered by 22 local tests.

Temporary production acceptance is separate from public submission. RELEASE_QA_MODE=true is effective only on https://gethomeo.co with FORM_ENABLED=false, QA_MODE=false, approved privacy, expiry in the future and a secret high-entropy RELEASE_QA_ACCESS_CODE. Only fixed synthetic fields can produce a notification. Real managed Turnstile hostname and action checks remain mandatory; the same token is verified a second time and must return timeout-or-duplicate before production QA email delivery proceeds. The actual restricted production Resend credential is used. No test keys or authentication bypass are deployed.

To exercise:
1. Open /contact#qa and /interest#qa on the actual domain; supply the temporary private code.
2. Verify and submit the prefilled test fields only; never enter personal information.
3. Verify both emails in the designated receiving inbox with subjects Homeo production QA — contact and Homeo production QA — interest, including replay rejection and phone/role.
4. Once accepted, disable RELEASE_QA_MODE and remove RELEASE_QA_ACCESS_CODE/expiry. Confirm stage QA is disabled or retained only for controlled testing.
5. Activate public forms only with explicit release approval and a verified successful delivery/rollback plan.

The release QA code expires after 24 hours, and public forms cannot activate while RELEASE_QA_MODE is true. No GitHub Actions workflow added.
