# HPW10 — Public form release

27 December 2026

Homeo Residential Services Ltd directed removal of the pre-launch collection gate and acceptance of the staging validation evidence as the basis for public form release. The site at gethomeo.co remains the Homeo pre-launch website; registration interest is not account creation.

## Release controls
- Production FORM_ENABLED=true; PRIVACY_APPROVED=true; PRIVACY_VERSION=2026-12-27.2.
- Production uses the real, domain-restricted managed Turnstile widget, exact hostname and action validation, mandatory consent, same-origin JSON, bounded payload, honeypot and server-side field validation. A notification is accepted only after the Resend API returns an email identifier.
- Interest registration requires name, email, phone, professional role, city or area and consent. Organisation is optional. General enquiries require name, email, message and acknowledgement; phone is optional.
- Notifications go only to info@gethomeo.co. Existing Zoho mail DNS and provider configuration were not modified.
- All temporary QA code paths, link handling for authentication, and QA credentials removed. Staging remains closed; it cannot accept public information.
- Public privacy notice remains approved, with phone contact purpose and 12-month mailbox retention.
- 17 local release tests passed. This release builds on the two delivered sandbox submissions and earlier 22-test controlled acceptance build. A real production form submission/delivery and replay check were not observed before the user approved removing the release gate. Do not represent sandbox or mocked verification as live evidence.

## Post-release check and rollback
Confirm the actual production status endpoint reports enabled and the public form controls load without QA. Monitor the first actual submission(s) for successful delivery, and promptly switch FORM_ENABLED=false if a delivery or verification defect appears. Retain privacy, Turnstile and validation protections. No GitHub Actions workflow added.
