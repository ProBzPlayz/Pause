# Codex Evidence Pack

**[Start here for judging](submission.md)** · [Runnable preview](https://github.com/ProBzPlayz/Pause/releases/tag/v0.1.0-preview.1) · [Final verification](final-verification.txt) · [Model and effort record](model-usage-log.md#final-review)

[64-second walkthrough](pause-demo.mp4) · [P3 case study](05-test.md#p3) · [P3 checks](phase-three-verification.txt) · [Acceptance gates](06-review.md#p3)

**Pause · English contest preview** · [Run locally](../README.md) · [Judge guide](judge-guide.md) · [Demo](demo-script.md) · [P2 responsive design](03-design.md#p2) · [P2 checks](05-test.md#p2) · [P2 verification](phase-two-verification.txt) · [P1 safety checks](05-test.md#p1) · [P1 verification](phase-one-verification.txt) · [L07 results](05-test.md#l07) · [L07 verification](local-verification.txt) · [J06 verification](judge-verification.txt) · [R05 verification](verification.txt)

Understand and Automate follow the supplied brief. The names of stages 02–07 remain provisional. Status describes observed work, not contest certification.

| Stage | Evidence and status |
| --- | --- |
| [01 Understand](01-understand.md) | Problem framing, user hypotheses, sources and consequences. No invented interviews. |
| [02 Define](02-define.md) | Three risk states, eight escalation rules and acceptance gates A1–A7. |
| [03 Design](03-design.md) | Client and server boundaries, failure handling, accessibility and responsive evidence layout. |
| [04 Build](04-build.md) | Eight feature commits, R05 refinements and the J06 explanation of risk triggers. L07 adds a separate on-device comparison. P1 hardens the inputs and cloud responses. P2 separates Core findings and AI annotations. P3 tests protective wording and model failures. |
| [05 Test](05-test.md) | 220 passing Node checks, real MiniLM comparisons and two browser targets. [Human comprehension check](comprehension.md) pending. |
| [06 Review](06-review.md) | Safety, privacy and accessibility findings, mitigations and residual risks. |
| [07 Ship](07-ship.md) | Runnable contest prerelease with ZIP verification. Human comprehension check open. |
| [08 Automate](08-automate.md) | The workflow checks the replay and generates an offline demo. Check the [hosted result for the submitted commit](https://github.com/ProBzPlayz/Pause/actions/workflows/verify.yml). |

## Trace the work

- [Codex sessions](codex-sessions.md) and [model usage](model-usage-log.md)
- [Initial implementation](04-build.md) · [Core fixes](../lib/core.ts) · [provider failure tests](../tests/provider.mjs) · [browser checks](../scripts/browser.mjs)
- Synthetic captures from the local preview — [input](screenshots/input.png), [mobile input](screenshots/input-mobile.png), [report](screenshots/report.png), [mobile report](screenshots/mobile.png), [local AI](screenshots/local-ai.png), [mobile AI](screenshots/local-ai-mobile.png), [cloud unavailable](screenshots/fallback.png), [P1 missing model](screenshots/phase-one.png)

## Entry instructions

After meaningful work, append the relevant stage record in the same change. Include the objective, actual decision, traceable artifact, observed result, failed attempts, verification gaps and follow-up. Cross-link the session and model records. Mark unobserved settings as unknown. Distinguish plans from results. Use only synthetic inputs and reviewed captures. Never include private user content, provider payloads or secrets.
