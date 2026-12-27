# HPW8 — Production readiness and release gates

## Approved operating scope
- Controller: Homeo Residential Services Ltd.
- Receiving mailbox: info@gethomeo.co (Zoho Mail); transactional sending from verified gethomeo.co (Resend).
- Authorised personnel only; mailbox retention up to 12 months, subject to applicable exceptions.
- Production preparations approved 27 December 2026, subject to final checks. Approval of preparations is not approval to activate public collection. Review provider data-processing and international-transfer safeguards before activation.

## Environments
- Staging: homeo-prelaunch-staging on workers.dev. Synthetic-only QA is restricted by the temporary QA code, exact hostname, Turnstile action, and fixed test fields.
- Production: homeo-prelaunch-production. Canonical origin https://gethomeo.co. Separate managed Turnstile widget restricted to gethomeo.co. Keep FORM_ENABLED=false, PRIVACY_APPROVED=false and QA_MODE=false until release conditions are satisfied. Do not enable QA access on production.
- The site must not claim to be operational before the gates are cleared. Do not route mail through a production Worker preview.
- Preserve existing Cloudflare MX/TXT/DKIM/SPF records. Domain attachment and www redirect require separate verification; do not edit mail DNS.

## Final release checklist
- [x] Five-page static check and fourteen local server validation tests.
- [x] Verified Resend sender domain, delivered standalone mail test, confirmed receipt.
- [x] Staging Turnstile widget and restricted sending secret bindings installed.
- [ ] Real staging contact form acceptance with fresh Turnstile token; verify delivered email.
- [ ] Real staging professional interest form acceptance with fresh Turnstile token; verify delivered email.
- [ ] Replay rejected and mobile interactions checked.
- [ ] Production-specific restricted Resend credential installed as RESEND_API_KEY.
- [ ] Final privacy notice and effective version approved, including processor agreements and transfer safeguards.
- [ ] Production custom domain and canonical redirect confirmed; mail records unchanged.
- [ ] Production synthetic acceptance and explicit user release approval before public submissions.
- [ ] Remove temporary staging QA secret / disable QA after acceptance.
- [ ] Confirm robots and cache headers appropriate to launch; forms closed if any gate fails.

## Cost and rollback
No Actions workflow added. Use local Node/Python checks and one direct deployment for an accepted build. If the launch is not accepted, leave the domain unbound and both activation switches false. After release, turn FORM_ENABLED off immediately if forms fail; restore the last accepted deployment without changing mail records.
