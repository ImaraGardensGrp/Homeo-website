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

