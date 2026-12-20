# Model usage log

## Entry template

- Date, session and stage — [reference]
- Task — [scope]
- Actual model and reasoning effort — [observable settings or unknown]
- Source of settings — [where verified]
- Selection rationale — [if known]
- Outcome and verification — [artifact and checks]

## U01

2026-12-18 · [Understand session](codex-sessions.md#u01)

Codex (GPT-6 per session instructions) assisted with problem framing and evidence review. Exact model variant, reasoning effort and selection rationale are unknown. See the session entry for checks and limitations.

## D02

2026-12-18 · [Define session](codex-sessions.md#d02)

Codex (GPT-6 per session instructions) drafted and checked the MVP safety contract. Exact model variant, reasoning effort and selection rationale are unknown. The session entry records document checks only.

## D03

2026-12-18 · [Design session](codex-sessions.md#d03)

Codex (GPT-6 per session instructions) drafted and reviewed the architecture and user experience against D02. Exact variant, reasoning effort and selection rationale are unknown. See the session entry for document checks and limitations.

## B04

2026-12-18 · [Build session](codex-sessions.md#b04)

Codex (GPT-6 per session instructions) implemented and checked the MVP. Exact variant, effort setting and selection rationale unknown. No application AI model was exercised live.

## R05 — Test through Automate

2026-12-18 · [Session](codex-sessions.md#r05)

The owner reported selecting Extra High after requesting Astra 6.3. The active agent identifies as Codex based on GPT-6 in session instructions. The selector, exact runtime model variant and effort cannot be independently verified. No per-task selector changes are claimed. Prioritize safety review and fallback testing, use scripted checks for routine formatting, build and packaging, and distinguish provider simulations from actual application model use.

## J06

2026-12-18 · [Session](codex-sessions.md#j06)

Codex (GPT-6 per session instructions) drafted counterexamples and reviewed the safety tradeoffs. Deterministic Node tests, formatting and browser automation handle repeatable comparisons without inference. The owner previously reported Extra High. Current selector, effort transitions, token counts and per-task billing are unverified. These records do not substantiate a different model or an effort switch.

### J06 — What the model did and what the tools checked

| Decision | Reason for the method | Inspect |
| --- | --- | --- |
| Have Codex propose near-neighbor inputs before changing the rules | The challenge was distinguishing meanings of the same words across contexts. A failing test commit preserved the original disagreement. | [Initial test revision](https://github.com/ProBzPlayz/Pause/commit/b1dbcd0) |
| Use local assertions for repeated runs | Comparing expected states, excerpts and rendered text does not need model inference. | [Regression cases](../tests/judge.mjs) and [browser suite](../scripts/browser.mjs) |
| Revisit the first repair with new wording | The first passing examples could hide dependence on familiar phrases. The new cases exposed voucher and countdown misses. | [Follow-up results](05-test.md) |
| Keep the decision rationale in Core | A model-generated rationale could contradict the risk floor or disappear during an outage. The same client-rendered explanation remains through provider errors. | [Core](../lib/core.ts) and [report](../app/page.tsx) |

The December 19 continuation used the same disclosed agent identity. No product API calls or per-step selector changes were required or observed.

## L07

2026-12-19 · [Session](codex-sessions.md#l07)

Codex (GPT-6 per agent instructions) reviewed privacy, evidence and failure boundaries. Exact selector, per-step effort and token usage remain unverified. The owner previously reported Extra High. Keep the engineering model separate from the product model. For the latter, use a pinned quantized MiniLM encoder for English sentence similarity only. A constrained, local comparison can work without credentials. Free-form advice would be harder to verify. Use Node and browser tests for repeatable checks without model-as-judge grading.

**Observed product inference.** Used [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/tree/1110a243fdf4706b3f48f1d95db1a4f5529b4d41), ONNX quint8 AVX2 export via ONNX Runtime Web 1.31.1 in single-threaded WASM, with @huggingface/tokenizers 0.2.0. Used [fixed example vectors](../scripts/prepare-model.mjs) and measured cosine similarity. No generative prompt or reasoning-effort selector applies to this encoder. No paid provider call was made.

**Engineering decisions.** Codex proposed contrast cases before the retriever, inspected disagreement examples, and narrowed the negation and number checks. The development scores did not justify lowering the similarity threshold to capture another case. Exact numerical checks, package digests and browser comparisons were delegated to scripts. See [the full outcome table](05-test.md#l07).

## P1

2026-12-19 · [Session](codex-sessions.md#p1)

Codex (GPT-6 per agent instructions) used for safety review, implementation and test design. The exact effort selector and token usage were not observable. The owner's earlier Extra High setting was self-reported. No claim of per-task selector changes. Focus reasoning on preserving evidence and distinguishing dangerous requests from warnings. Use deterministic tests for comparisons, formatting and packaging. Keep product inference separate from these engineering decisions.

P1 outcome · Used human-readable policy expectations as assertions and generated formatting variants programmatically. No model judged its own output. Reran the previously pinned MiniLM encoder on the synthetic comparison suite and in Chrome. Kept its weights and numeric thresholds unchanged. The cloud response tests used fixtures. The most consequential decisions were the boundary between negation and a new request and how to preserve Core through a partial response. [Observed results](05-test.md#p1).

## P2

2026-12-19 · [Session](codex-sessions.md#p2) · [Review](06-review.md#p2)

Codex (GPT-6 per agent instructions) handled interface design, code, visual inspection and test planning. Focused review on keeping AI annotations out of Core decisions and shared text. Used automated layout checks, formatting and scripted scenarios for repetitive comparisons. The selected effort and token counts are unobserved. The owner's earlier Extra High setting was self-reported. No per-task model switching is claimed.

Product inference is separate. The existing MiniLM model compares synthetic wording locally. The optional cloud path uses a disabled provider and intercepted test responses during verification. No live provider call is claimed.

## P3

2026-12-19 · [Session](codex-sessions.md#p3) · [Observed trials](05-test.md#p3)

Codex (GPT-6 per agent instructions) performed the engineering review. Exact runtime effort, costs and token counts were unobserved. The owner previously reported Extra High. There is no verified selector change or separate judging model.

| Decision | Why this allocation | Check |
| --- | --- | --- |
| Preserve the warning on a conditional sign-in request | A change to severity could hide a real demand following a warning. Focused reasoning on this boundary. | [Mixed demand and screenshot cases](../tests/patterns.mjs) |
| Improve optional interpretations | Compared the same inputs at 48, 59 and 60 references with one unchanged MiniLM encoder. Kept thresholds fixed. | [Failure and regression record](phase-three-verification.txt) |
| Verify the story in the demo | Used deterministic field comparisons, image digests and decoded frames for repeatable judgments. Codex reviewed visible wording and captures. | [Renderer](../scripts/demo.mjs) |
| Package and publish | Used scripts for formatting, tests, archiving and checksum generation. | [Release record](07-ship.md#p3) |

No paid cloud inference was used. The product model scored similarity only. It did not grade the project or decide the expected test labels.

## Final review

2026-12-19 · [Session](codex-sessions.md#final-review) · [Test results](final-verification.txt)

**Engineering.** Codex based on GPT-6, as identified by the agent instructions. The owner explicitly reported Extra High for this review. Exact runtime variant, effort telemetry, token cost and any earlier selector changes are unverified. The following describes how work was allocated, without claiming runtime switches.

| Work | Decision and reason | Independent check |
| --- | --- | --- |
| Understand, define, design | Use Codex to turn the decision under pressure into explicit invariants. Separate observations from hypotheses. | [Contract](02-define.md) and [failure design](03-design.md) |
| Build and test | Compare synthetic counterexamples before changing safety-sensitive interpretation. Keep severity deterministic. | [Before and after](phase-three-verification.txt) and [test code](../tests/patterns.mjs) |
| Review | Prioritize ambiguous warnings, private inputs, packaging boundaries and identical fallback behavior. | [Measured limitations](06-review.md#p3), release file exclusions and checks after extraction |
| Ship and automate | Delegate repetitive comparisons to Node, Chrome, file digests and CI. Keep the publishing job separate from application execution. | [Workflow](../.github/workflows/verify.yml) and [release procedure](08-automate.md#final-review) |

**Product.** MiniLM compares local wording against 60 reviewed examples. It cannot write advice. The separate cloud adapter was exercised with disabled service and fixtures. No paid model invocation or model-based grading is claimed.

## Source setup

2026-12-20 · Codex (GPT-6 per agent instructions) inspected dependency resolution and the public files. Used actual package layouts and browser runs to verify the fix. No verified selector or effort change. No live cloud call. [Session](codex-sessions.md#source-setup).

## Privacy maintenance

Codex (GPT-6 per agent instructions) reviewed the release update, scoped workflow permissions and verified the public package. Reasoning setting unverified. No live provider test. [Session](codex-sessions.md#privacy-maintenance).
