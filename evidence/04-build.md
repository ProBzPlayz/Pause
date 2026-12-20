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

## L07 · Local semantic comparison

The [development cases](https://github.com/ProBzPlayz/Pause/commit/c793230) preceded this implementation. [Build preparation](../scripts/prepare-model.mjs) checks a pinned model revision, prepares 48 reference vectors and bundles the [worker](../lib/semantic.worker.ts). The [encoder](../lib/encoder.ts) returns a normalized 384-dimensional vector per passage. [Selection](../lib/patterns.ts) checks the full numeric matrix, ranks category maxima including ordinary examples, requires a literal cue and checks context. Its only possible contribution is one reviewed interpretation, an alternative and an independent verification question.

The first Node comparison found 8 of 12 target patterns. We retained the 0.55 similarity floor and 0.055 separation from the next group. These are heuristic review thresholds, never probabilities of fraud. See [test observations](05-test.md), [session](codex-sessions.md#l07) and [model log](model-usage-log.md#l07).

## P1 · Hardening changes

| Revision | What to inspect |
| --- | --- |
| [70897fb](https://github.com/ProBzPlayz/Pause/commit/70897fb) | Initial safety expectations before code changes. |
| [b096770](https://github.com/ProBzPlayz/Pause/commit/b096770) | [Deterministic input preparation](../lib/review-input.ts), original wording, local model vetoes and follow-up fixtures. |
| [8e76928](https://github.com/ProBzPlayz/Pause/commit/8e76928) | [Bounded JSON handling](../lib/bounded-json.ts), destination checks and cancellation across the optional cloud path. |
| [2232fa1](https://github.com/ProBzPlayz/Pause/commit/2232fa1) | [Browser checks](../scripts/browser.mjs) and the expanded [formatting sweep](../tests/phase-one.mjs). |

`git diff --exit-code 9b26ed0 2232fa1 -- lib/core.ts` returned no differences. Decisions can still change for individual messages because preparation recognizes additional wording and distinguishes some benign uses before calling Core. No model can select a risk state. See the [design](03-design.md#p1--preserve-the-source-of-each-observation).

## P2

[Interface revision adc9c22](https://github.com/ProBzPlayz/Pause/commit/adc9c22) · [Browser coverage 527594c](https://github.com/ProBzPlayz/Pause/commit/527594c) · [Session](codex-sessions.md#p2)

The [input form](../app/Input.tsx) accepts a pasted image in an empty field through the existing local image checks and OCR path. Ctrl or Cmd with Enter submits through the same form validation. The [courier](../app/Courier.tsx) is an original decorative SVG. The official mark remains in the header.

The [page](../app/page.tsx) keeps the Core report separate from optional notes. The [evidence list](../app/Evidence.tsx) associates approved wording with a finding by validated index. [Cloud controls](../app/Cloud.tsx) disclose categories and possible wording and provide a way back to the notes. [Second look](../app/SecondLook.tsx) presents the matched cue and a question without taking a report as input. Only reviewed wording changed in the pattern library. Core, input normalization and safety validation are unchanged from fa287ca.

## P3

[New cases](https://github.com/ProBzPlayz/Pause/commit/3793ed1) → [repair](https://github.com/ProBzPlayz/Pause/commit/fe9f202) → [browser replay](https://github.com/ProBzPlayz/Pause/commit/aa6fa06) → [walkthrough](https://github.com/ProBzPlayz/Pause/commit/a363318)

Added a [conditional wording check](../lib/conditional.ts) shared by the optional comparison and the report wrapper. The wrapper can append a limitation. The page adjusts the summary only for a single sign-in request so mixed requests remain visible. The risk decision, next step and avoid list stay with [Core](../lib/core.ts), unchanged from 685dce0.

Expanded the reviewed reference bank from 48 to 60 entries. Added checks for completed payments, unchanged details, third-party numbers and protective language. Kept the model weights, similarity floor, competition margin and literal evidence requirement fixed. The [comparison results](05-test.md#p3) include the intermediate regression.

## Source setup after the contest tag

[d736c6d](https://github.com/ProBzPlayz/Pause/commit/d736c6d) resolves Tesseract Core relative to Tesseract.js and Scheduler relative to React DOM. The earlier setup assumed both indirect dependencies were hoisted. That failed in a separate pnpm installation before Next.js started. The fix covers OCR preparation and license collection. npm and package-lock.json remain the canonical install. No lockfile, product rules or existing prerelease assets changed. [Checks](05-test.md#source-setup).
