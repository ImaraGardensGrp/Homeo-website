# HPW9 — Pre-launch website publication

27 December 2026

## Public website
Homeo Residential Services Ltd approved publication at gethomeo.co with submissions closed. The production Worker serves the five accepted pages. The apex custom domain is connected; the existing mail/DNS records were verified unchanged. The approved privacy notice is effective 27 December 2026. The controller confirmed authorised mailbox access, the 12-month deletion process and review of provider/data-transfer safeguards. The production privacy gate is true; FORM_ENABLED remains false and QA_MODE remains false.

## Acceptance evidence
- Home, About, Contact, Register your interest, and Privacy opened over HTTPS on gethomeo.co.
- Contact and professional interest controls and submit buttons observed disabled in production.
- Static checks and fourteen local server tests passed.
- Staging and production Resend secrets installed as secret_text; no credentials in Git.
- Two staging browser submissions using Cloudflare's official sandbox widget and test Siteverify response passed and were marked delivered in Resend at the designated inbox. No real lead submitted.
- Sandbox test mode was temporary and staging-only; it does not establish real managed-widget acceptance or the production credential's actual delivery. Real hostname/action and replay verification remain separate acceptance gates.
- Production domain-specific managed widget retained. No production test keys are deployed.

## Next release gate
1. Verify real managed Turnstile on both staging forms with synthetic data, verify delivery and rejection of replay.
2. Establish and verify a controlled production synthetic test without opening public collection, then remove the temporary QA access.
3. Complete mobile interaction acceptance.
4. Obtain explicit approval to switch FORM_ENABLED to true.
5. Immediately confirm successful delivery and fail closed on errors.

No GitHub Actions workflow added.
