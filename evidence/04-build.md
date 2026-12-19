# 04 Build (provisional)

## Entry template

- Date and reference — [date, session or issue]
- Objective — [question or acceptance criterion]
- Change and affected components — [details]
- Observed outcome — [actual result and supporting evidence]
- Verification — [method, result and gaps]
- Artifacts — [relative links, commit or run URL]
- Follow-up — [open questions or planned work]

## B04 — Local MVP

2026-12-18 · [Session](codex-sessions.md#b04) · [Model usage](model-usage-log.md#b04)

Implemented the [D03 design](03-design.md) as a local-first Next.js application. Reproduce using the [README](../README.md).

| Revision | Work |
| --- | --- |
| 9508570 | Application shell and package lock |
| 5bdf8e4 | Message and image intake, self-hosted OCR |
| 74bf617 | Structured server-side explanation selection |
| fd74417 | Deterministic English rules |
| 8cc7275 | Schema checks and synthetic tests |
| 6f9b782 | Local results and optional enrichment |
| b79eb27 | Sanitized share preview |
| This entry's revision | Brand styling, integration fixes, documentation and checks |

The first production build identified a widened state type. Narrowed the union and rebuilt successfully. TypeScript check and 13 Node tests passed. A local Chrome smoke check at 375 CSS pixels exercised a high-risk code request, AI unavailable notice, sanitized share preview and reset. A generated PNG reading “Send money now” produced that text in the editable field. No real user data or live provider was used.

### Differences and open checks

The provider receives fixed options selected by category instead of message excerpts. Core uses limited pattern matching and keeps screenshot results at least Needs verification. Evidence appears as paired excerpts without interactive source navigation. The upload size cap precedes decoding but pixel count is checked after decoding. The limiter is process-local. Live AI, deployment safeguards, cancellation races, native sharing, broader calibration, accessibility and participant comprehension remain unverified. This entry does not certify A1–A7.

## R05 — Review changes

Reworked the one-page flow with a local font pair, keyboard-accessible help, three synthetic examples, readable action summaries and a sanitized share preview. Screenshots now undergo header and pixel checks before bitmap decoding. The worker has cancellation and a bounded wait. Privacy headers limit network destinations. See [Test](05-test.md) for the tested environments and remaining limitations.

## J06 — Explain the decision

High-risk results now include a plain-language reason immediately above the highlighted evidence. The local assessment derives this explanation from the first matching escalation condition. It is display metadata outside the closed version 1 response, remains unchanged during enrichment and clears with the report. The [browser check](../scripts/browser.mjs) asserts a payment explanation and includes the rationale in its fallback comparison.
