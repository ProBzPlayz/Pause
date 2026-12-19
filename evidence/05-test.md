# 05 Test (provisional)

## Entry template

- Date and reference — [date, session or issue]
- Objective — [question or acceptance criterion]
- Cases, commands and expected behavior — [details]
- Observed outcome — [actual result and supporting evidence]
- Verification — [method, result and gaps]
- Artifacts — [relative links, commit or run URL]
- Follow-up — [open questions or planned work]

## R05 — Core calibration

On 2026-12-18, 13 of 39 new [contract checks](../tests/contract.mjs) failed against the B04 implementation. These included separated pressure cues, a warning misread as a request, an ordinary subdomain flagged as deceptive and unsupported addresses accepted. A first fix still missed “Urgent: send $50” because a word boundary followed a space. Corrected the currency matcher and reran node --test tests/*.mjs. All 52 checks passed, including the 13 original tests. Type checking passed.

A1 uses five cases per input type at the text boundary, including simulated OCR transcriptions. A3 starts with four routine, four ambiguous and four concerning cases plus additional regressions. These are synthetic policy checks, not field accuracy estimates. See [session R05](codex-sessions.md#r05).

### A2 — Provider boundary

[Provider tests](../tests/provider.mjs) use a local transport double, synthetic model name and placeholder credential. An outage was initially classified as invalid output (502). Separated transport failure (503) from invalid responses. All 65 Node tests then passed including the simulated deadline, refusal of unexpected fields, duplicate keys, duplicate indices, incomplete responses, unsafe choices, excessive bytes and a valid allowlisted enrichment. This does not test a live model.

### Browser and regression results

On Windows with Node 24.18.0, [the Chrome suite](../scripts/browser.mjs) ran against a production Next server and a separate loopback release. During development, an obsolete OCR label and an assertion made before the async status settled caused failures in the test harness. Updated both waits, then reran both targets successfully.

| Gate | Observation | Still open |
| --- | --- | --- |
| A1 | 15 analysis fixtures plus full browser examples and synthetic OCR. Literal excerpts and complete result fields checked. | Wider image and language variation. |
| A2 | Controlled responses for missing credentials, disabled service, outages, limits, deadlines, malformed JSON, unsafe and incomplete results. The browser compares the state, summary, advice, evidence and limitations with the original snapshot. A valid simulated response adds wording. | Live provider and spending review. |
| A3 | Routine, ambiguous and concerning examples, mixed signals, all eight rule families and additional device regressions. | Independent language and calibration review. |
| A4 | Six local checks per target, two per input type. No analysis requests without consent, external browser requests or marker in monitored traffic, selected storage, logs or share preview. | Native share destinations, full cache forensics and third-party retention. |
| A5 | **Not run.** No participants recruited and no findings inferred from automation. | [Comprehension protocol](comprehension.md). |
| A6 | Empty input, malformed URL, invalid and oversized files, correction, cancellation and service errors exercised. | More devices and low-memory conditions. |
| A7 | Repeatability, offline text checks after loading, stale response suppression, keyboard dismissal, reset focus and horizontal reflow checks at 320 and 390 CSS pixels. Two axe scans per target on the initial and high-risk views reported no violations under the selected WCAG 2.0/2.1 A and AA rules. | Screen reader, real phone, zoom and full WCAG review. |

The suite checks selected browser storage and server output using a synthetic marker. It cannot prove that no data exists anywhere. See [the mobile capture](screenshots/mobile.png) for the revised evidence layout.

## J06 — Pre-fix judge probe

Baseline 3ae1acc passed 11 of 20 [new cases](../tests/judge.mjs). Cases 01, 02, 13, 16 and 20 missed high-risk patterns. Cases 05, 06, 07 and 09 escalated ordinary or ambiguous statements. Run node --test tests/judge.mjs at this test-only revision to reproduce the failures. All expectations are synthetic policy decisions.

### J06 — Follow-up and countdowns

2026-12-19 · First probe 11/20, second probe 8/10 and fresh challenge 11/12 **before each corresponding repair**. The challenge at 8e5708a missed “30 seconds left to pay”. Changed deadline matching to include seconds and remaining-time language. Added an ordinary appointment-duration control and a literal evidence assertion. The final Node suite passed 114 checks, including all 44 [judge regressions](../tests/judge.mjs). These are now known cases, not an independent estimate of detection quality.
