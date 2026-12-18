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
