# Homeo — Pre-launch website

This repository contains the standalone, professional-first Homeo pre-launch website, based on the accepted Homeo Figma designs.

## Cost controls

- No GitHub Actions workflows are configured. Pushes do **not** initiate CI builds or deployments.
- The site is plain HTML/CSS/JavaScript with **no npm dependencies** or external font/CDN dependencies.
- Validate locally with `python3 -m http.server 4173` and manual browser/device checks.
- Production publishing is manual and requires an explicit release decision.
- Never commit Cloudflare credentials, API tokens, Zoho passwords or form-delivery secrets.

## Pages

- `/` — professional-first Homeo landing page
- `/about.html` — Homeo's residential purpose
- `/contact.html` — general enquiries (non-operational until a secure backend is connected)
- `/interest.html` — professional interest (non-operational until secure capture is connected)

## Launch gates

Approved Homeo concept photography from the Figma design is integrated as locally hosted WebP assets (hero: 1:24; Stay Rent Own: 35:5; About: 35:7). These concept images are illustrative, not photographs of actual Homeo clients or properties. Implement secure form processing, a privacy notice, accessible validation, anti-abuse controls and end-to-end checks before enabling submission. Do not treat the design-only forms as functional registrations.

## Design source

https://www.figma.com/design/xvEkBKuOr3g8KoZaCX3w9n


## HPW7.2 — operational readiness
The Worker implements same-origin JSON submission, payload bounds, field validation, explicit consent / acknowledgement, honeypot, server-side Turnstile hostname/action verification, and transactional email to the fixed receiving inbox `info@gethomeo.co`. No form database or automatic marketing messages are created. Email delivery acceptance is not proof of receipt.

Run `node --test tests/forms.test.mjs` and `python3 scripts/check.py` locally. For deployment, keep `FORM_ENABLED=false` and `PRIVACY_APPROVED=false` until the controller identity, retention and privacy notice are approved, dedicated Turnstile website keys and a restricted Resend sending credential are securely configured, and synthetic end-to-end submissions and replay tests pass. Set `PUBLIC_ORIGIN` to the exact deployment origin, provide `PRIVACY_VERSION`, `TURNSTILE_SITE_KEY`, and store `TURNSTILE_SECRET_KEY` and `RESEND_API_KEY` as Worker secrets. Do not use production secrets in test fixtures. Allow only the Turnstile script/frame origin in CSP when enabling the form. No additional GitHub Actions workflows.

## HPW7.3 — connected staging QA
A dedicated managed Turnstile widget is scoped to staging and local hosts; production must use a separate widget. The staging Worker may enable `QA_MODE=true` with a high-entropy secret `QA_ACCESS_CODE` for synthetic-only testing at `/contact#qa` and `/interest#qa`. Without the code, both API and UI remain closed. The server only permits the fixed synthetic sample fields; QA messages are explicitly marked in the subject line and cannot use an arbitrary reply-to address. Public submission readiness is restricted to `https://gethomeo.co`. Delete the QA credential and disable QA mode after validation. Resend and Turnstile secrets must not be recorded in Git or shared in chat.
