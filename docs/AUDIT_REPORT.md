# Phase 0 — V2 Baseline Audit Report

**Audit date:** 2026-12-04  
**Repository:** https://github.com/atelierog/Invitation_Card  
**Production URL:** https://atelierog.github.io/Invitation_Card/  
**Baseline commit:** `c6c36b38b78ac2048e5efd825e433020f6f4ba26`  
**Owner-selected baseline tag:** `v2-baseline`

## Executive status

Phase 0 is **partially verified; live-browser verification remains blocked** in the audit environment. No application code, styling, assets, deployment configuration, payment integration, or backend resources were changed. No spending or paid service activation occurred.

## 1. Repository and baseline verification

- Repository exists and is public: `atelierog/Invitation_Card`.
- Default branch: `main`.
- The requested baseline commit exists. Its message is `Fix project directory structure`.
- GitHub compare reports `main` and the requested baseline commit as **identical**: zero commits ahead, zero behind, zero changed files.
- The commit's changed-file listing includes the self-hosted font assets/licences and `js/app.js`; current repository files include the expected root page, CSS, JS, fonts, favicon and robots file.

**Conclusion:** The current GitHub `main` branch matches the requested baseline commit exactly.

## 2. Baseline tag check

The owner-selected tag `v2-baseline` was checked by resolving it as a GitHub content ref. GitHub returned HTTP 404: **No commit found for the ref v2-baseline**.

**Conclusion:** The tag was not present at audit time. No branch was substituted and no tag was created.

### Owner steps to create the exact tag

On GitHub:
1. Open the repository and navigate to **Releases** → **Draft a new release**.
2. In **Choose a tag**, enter `v2-baseline` and choose **Create new tag: v2-baseline on publish`.
3. Set the target to the exact commit `c6c36b38b78ac2048e5efd825e433020f6f4ba26` (select the commit by SHA, not merely the current branch head).
4. Publish the release/tag, then verify that the tag resolves to that exact SHA.

Alternatively, from a local clone:
```bash
git fetch origin
git tag v2-baseline c6c36b38b78ac2048e5efd825e433020f6f4ba26
git push origin v2-baseline
git ls-remote origin refs/tags/v2-baseline
```
If the tag already exists when these steps are attempted, inspect its target first; do not move or overwrite it without explicit owner approval.

## 3. V2 functionality inventory (source inspection)

The repository source contains these V2 capabilities:

- 13 occasion presets with editable invitation copy.
- Six visual themes.
- Heading/body font selection, font sizes, text/accent colours, alignment and border controls.
- Six background palette choices, custom background colour, image upload and overlay controls.
- Portrait 5:7, square 1:1 and landscape 7:5 layouts; text auto-fit logic.
- PNG export at 2× and 3×.
- Copy invitation text.
- Browser print / save as PDF.
- Save/load drafts in browser storage; background images are explicitly not included in saved drafts.
- Self-hosted WOFF2 fonts with OFL licence files.
- No authentication, backend, database, third-party runtime API or payment integration in the inspected source.

This is a **source inventory**, not proof that each feature passed a live browser test.

## 4. Security and hosting configuration (source inspection)

The repository contains an `_headers` file declaring:
- Content-Security-Policy with scripts/styles restricted to self and no network connections.
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`.
- Permissions-Policy disabling camera, microphone, geolocation, payment and USB.
- Cross-Origin-Opener-Policy and Strict-Transport-Security.
- Cache rules for fonts, CSS, JS and the root document.

The README explicitly states that GitHub Pages ignores the `_headers` file. Therefore these declarations **must not be assumed active** on the GitHub Pages production host. Live response headers could not be retrieved in this audit run.

The CSP in the file is strict and is suitable for review, but the effective production policy is unverified. The HSTS declaration includes `includeSubDomains`; its applicability and safety must be assessed against the actual host and all relevant subdomains before changing it.

## 5. Live deployment verification — blocked / not evidenced

The production URL was opened through the available web retrieval path, which returned an internal access error. A direct HTTP request from the audit runtime also failed before connecting because DNS resolution was unavailable (`Temporary failure in name resolution`).

As a result, this audit could not reliably establish:
- Live HTTP status, final URL, response headers or cache behaviour.
- Whether the deployed HTML/CSS/JS/assets match the source commit.
- Whether all 13 presets, six themes, image upload, draft save/load, copy, PNG export and print/PDF work on the live deployment.
- Actual asset request status, font loading, console errors, CSP violations or third-party requests.
- Mobile layout and touch interaction at 320px and other viewport widths.

No browser automation or live DevTools session was available in this audit run. No live test is marked as passed without evidence.

## 6. Local versus live findings

The earlier local Chromium audit report supplied by the owner/Claude reported:
- V2 controls and exports passed local checks.
- Responsive layout passed down to 320px.
- No console errors or CSP violations in that local run.
- No third-party network requests detected.
- Known local findings included faded placeholder text in print/PDF and a missing H1.

Those are reported local results only. They do not establish production behaviour. This run confirmed source-level structure and commit parity for `main`, but could not compare the live deployment to that commit.

## 7. Outstanding items before Phase 0 can be closed

1. Owner creates and verifies `v2-baseline` pointing to the exact baseline SHA.
2. Run a real live-browser audit against the production URL, including a clean mobile viewport (320px and common phone widths).
3. Verify live headers and every referenced CSS, JS, favicon and font asset over HTTPS.
4. Exercise each existing V2 workflow on production and record pass/fail evidence.
5. Inspect browser console and network requests during those tests.
6. Compare the live deployment artifact/commit to `c6c36b38b78ac2048e5efd825e433020f6f4ba26`.

## 8. Change and spending log

- Application source changes: **none**.
- Feature changes: **none**.
- Deployment changes: **none**.
- Backend, database or account resources created: **none**.
- Payment gateway or live payments: **not activated**.
- Paid services, trials, upgrades or purchases: **none**.
- Cost incurred by this audit: **₹0**.

## Phase 0 decision

**NOT READY FOR PHASE 1 APPROVAL.** The source branch and baseline commit match, but the baseline tag is missing and live production verification is incomplete. Preserve V2 unchanged. Complete the outstanding live checks and obtain owner approval before implementation begins.
