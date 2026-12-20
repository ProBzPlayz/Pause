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

## L07

2026-12-19 · [Pre-implementation cases](https://github.com/ProBzPlayz/Pause/commit/c793230) · [Cases including follow-up](../tests/pattern-cases.mjs) · [Real local model evaluation](../scripts/evaluate.mjs) · [Selection tests](../tests/patterns.mjs)

**Question** — Can an optional comparison add a specific possibility when Core cannot identify an action, without changing its warning or producing a suggestion for lookalikes?

| Synthetic cases | Intended matches | Target abstentions | Wrong suggestions | Correctly quiet on controls | Added when Core action was unknown |
| --- | ---: | ---: | ---: | ---: | ---: |
| Development, initial and final | 8/12 | 4 | 0 | 12/12 | 6/10 on final run |
| Follow-up, first attempt | 6/7 | 1 | 2 | 5/7 | Not measured on first attempt |
| Follow-up, after context checks | 6/7 | 1 | 0 | 7/7 | 4/5 |
| Additional demonstration contrasts, final | 1/1 | 0 | 0 | 2/2 | 1/1 |

“Target abstentions” counts missed target patterns. “Added” counts correct suggestions among targets whose Core requested action was unknown. It does not mean a risk label changed. In the first two sets combined, 10 of 15 such inputs received the intended extra context. The third set includes the app's demonstration, so it is reported separately.

- The four development misses involved a broken-phone story split over several sentences, a job deposit, an indirect secrecy request and moving a purchase to another app. A further request to keep quiet missed on the follow-up. Keep weak matches silent.
- “Our bank details have not changed” and “We don't need a deposit for the job” both produced incorrect suggestions. A negation veto fixed these. A broad veto also suppressed a genuine phone-change example about no longer being able to use the old phone. Restrict that exception to the old device clause.
- An extra probe about using a number in maths homework produced a contact-change suggestion. Require contact context beyond a family greeting. The camera example is rejected by the ordinary-message comparison. The first masking unit test also caught a swallowed sentence boundary after a phone number. Split before masking.

Reproduce with `npm run build` and `npm run evaluate`. To inspect group scores on these synthetic fixtures only, run `node scripts/evaluate.mjs --inspect`. The same engineering agent authored the cases, changed the context checks and reran them. These are now regression cases. They cannot support a claim about real-world accuracy or user comprehension.

### L07 verification

The [selected output](local-verification.txt) records 126 passing Node checks including the fixture module, type generation, compilation, the three model runs and both browser targets. A separate Chrome run on the extracted ZIP passed. The first two portable checks ran concurrently and hit different browser timeouts at OCR text entry and while waiting for a stalled worker. Repeated the full verification and ZIP check sequentially with the original timeouts and assertions. The exact cause of the earlier timing failures remains uncertain.

On the new-number example, the browser required the literal “new number” and the saved-contact question. It compared visible Core fields before and after inference, checked the share preview, observed local asset requests only and repeated the snapshot checks through a corrupt reference file, malformed advice, cancellation and timeout. Accessibility checks ran on input, high-risk report and local comparison. No participant, screen reader or live provider result is claimed.

## P1

2026-12-19 · Safety hardening · [Session](codex-sessions.md#p1) · [Model record](model-usage-log.md#p1)

At 9b26ed0 exploratory synthetic messages exposed ambiguous language and missed requests. Before editing application code, Codex encoded a [43-check regression suite](../tests/phase-one.mjs). The initial run passed 14 checks and failed 29. Of 22 targeted requests, 18 missed a state or an evidence requirement. Seven of 16 controls were escalated and all four formatting-only inputs received a result. The remaining check covers unchanged reports on straightforward inputs. Reproduce with `node --test tests/phase-one.mjs` at the [test-only revision](https://github.com/ProBzPlayz/Pause/commit/70897fb). These are intentionally difficult examples selected after probing the app. They cannot estimate product accuracy.

### P1 input follow-up

The first repair passed 41/43. In the two remaining cases Core noticed the demand but the quoted credential came from an earlier warning. The next 20 cases passed 9/20 initially. Examples exposed a misread incoming-code notice, missing remote-control wording and a misleading quote when a denied payment preceded a demand to settle an invoice. Additional checks exercise secrecy versus advice to keep a password private, inserted formatting marks, visibility and length boundaries and local AI suggestions on warnings.

After revision, `npm test` passed 199 Node checks at this stage. The real local model evaluation still matched 8/12 development targets, 6/7 follow-up targets and the demo case, with zero wrong suggestions on these known sets. In the follow-up set four requests now have an unknown Core action, down from five because the wording around settling a bill is recognized. Local comparison added the expected pattern on three of those four. This is an input handling change, not model training.

### P1 cloud boundary

Before the server repair, the earlier 18 provider tests passed and all 12 additional [provider tests](../tests/provider.mjs) failed. They covered duplicate keys, a host or port mismatch, conflicting metadata, wrong content type, unexpected role or refusal, prior cancellation and a provider that never finished connecting or reading. All 30 passed after the repair. Four [reader tests](../tests/bounded-json.mjs) check escaped text, byte boundaries, malformed encoding and cancellation. The simulated provider is an injected function. No paid call was made.

### P1 final verification

[Selected local output](phase-one-verification.txt) · [Browser assertions](../scripts/browser.mjs) · [Fallback screenshot](screenshots/phase-one.png)

At 2232fa1 all 216 Node checks passed. One test within that count inserted each of eight formatting marks at every internal position of the first cue in six requests, for pasted messages and reviewed OCR text. All 560 variants remained high risk with literal evidence, limitations and guidance. These are generated variations of six synthetic messages, not independent messages.

Both production Next and the packaged server passed Chrome checks. The tests compare a report before and after a simulated model 404, disable connectivity, evaluate fresh input and check that page exit clears the view. A redirect, duplicate fields, oversized body and incorrect media type were rejected without changing the measured Core fields. Real local inference was exercised separately from simulated provider responses. A production dependency audit reported zero known vulnerabilities at check time. The five-person comprehension exercise, manual assistive technology assessment and live cloud trial remain open.

## P2

[Selected output](phase-two-verification.txt) · [Browser assertions](../scripts/browser.mjs) · [Session](codex-sessions.md#p2)

At 527594c, `npm run verify` passed all 216 Node checks, route generation, TypeScript, production build, on-device evaluation, packaging and Chrome runs against Next and the preview server. The local model still missed four development cases and one challenge case. See [the evaluation design](#l07) for interpretation. The production dependency audit returned zero known vulnerabilities at check time.

- Checked for horizontal overflow at 320, 360, 390, 768, 950, 951, 1024, 1190, 1191, 1360 and 1440 CSS pixels across the input and delivery example. Compared actual element bounds at 390 and 1360. Checked heading focus, return to input, both dialogs, Ctrl+Enter and the overlong-input error.
- Sent a synthetic PNG via a browser paste event and the file picker. Confirmed extracted words with real local OCR. Tested cancellation and invalid images.
- Ran the actual on-device model. Checked cue, alternative heading and verification question. Compared Core report fields during failure and cancellation. Verified that the consent panel shows reviewed wording, simulated a valid cloud response, focused the added note and checked its omission from the share preview.
- Automated axe checks for the selected WCAG 2.0 and 2.1 A and AA rules reported no violations on tested states. These checks cover selected browser views. [Remaining validation](06-review.md#p2).

## P3

2026-12-19 · [Selected output](phase-three-verification.txt) · [Cases](../tests/pattern-cases.mjs) · [Evaluation](../scripts/evaluate.mjs) · [Model record](model-usage-log.md#p3)

**Can the local model add a reason to check without turning protective advice into a new concern?** Wrote seven pairs before running them, one per pattern. Each pairs a possible request with a related message where the model should stay quiet. Two of nine focused unit checks failed before the fix. The real encoder made three wrong suggestions on the seven new controls. These involved unchanged bank details, telling parents about secrecy and reporting a login-code request.

| Synthetic set | Intended suggestions before → after | Correct abstentions before → after | Added context when Core action was unknown, final |
| --- | --- | --- | --- |
| Development | 8 → 12 of 12 | 12 → 12 of 12 | 10 of 10 |
| Follow-up | 6 → 7 of 7 | 7 → 7 of 7 | 4 of 4 |
| Seven new pairs | 6 → 6 of 7 | 4 → 7 of 7 | 4 of 5 |
| Demo contrasts, separate | 1 → 1 of 1 | 2 → 2 of 2 | 1 of 1 |

The first revision with 59 references suppressed a previously detected bank change and missed the equipment deposit. Two competing everyday examples were too similar to the targets. Revised these controls while retaining the unchanged-account and refund checks. Added a work-clothing deposit reference. The final 60-reference run still missed “We need a deposit for the uniform before you can start work.” The best score rounded to 0.549, below 0.55. Kept the threshold. The optional comparison abstained and Core still showed Needs verification.

The same engineering session inspected and revised these cases. They are regression checks. They cannot establish accuracy on unseen messages. The three non-demo groups had 19 total targets with no action identified by Core, of which 18 gained the expected tentative interpretation. This measures an additional explanation only.

**Replay.** At aa6fa06 all 218 Node checks passed. Chrome ran against production Next, the portable server and a separate ZIP extraction. The [browser sequence](../scripts/browser.mjs) compared the same input with MiniLM running and a simulated 404. Risk, summary, guidance, avoid list, evidence and limitations matched. The two guidance images had identical SHA-256 digests. The loaded page then checked a fresh delivery request offline. OCR, share omission, provider failure cases and axe checks also passed. The npm production audit reported zero known vulnerabilities at check time.

## Final review

[Local output](final-verification.txt) · [Packaging change](https://github.com/ProBzPlayz/Pause/commit/12efc59)

At 12efc59 all 220 Node checks passed. New fixtures cover stray generated files, hidden paths, source maps and missing local model assets. Production Next, the portable server and a separate extraction passed the browser sequence. The portable runs also exercised occupied and invalid ports. All 49 files in the local archive matched the input directory after extraction. The production dependency audit reported zero known vulnerabilities at check time. [Human validation](comprehension.md) remains open.

## Source setup

Reproduced the missing top-level Tesseract Core directory on Windows with the tagged source. At d736c6d, Node 24.18.0 passed 220 tests, build, local evaluation, packaging and Chrome checks against both servers in the npm checkout and a separate checkout with pnpm 11.15.0 dependencies. The latter used a verified model cache and an existing installation. The verify script runs its subtasks through npm. The pnpm development command itself ran the preparation hook, prepared 60 examples and served the form with HTTP 200. This does not establish a frozen pnpm install from a fresh checkout.

A limited pattern scan of repository history through the fix, the published ZIP and HTML found no matching credential patterns. A pattern scan does not establish absence of secrets. Review commit identity separately from file content. [Session](codex-sessions.md#source-setup).
