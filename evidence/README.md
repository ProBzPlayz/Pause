# Codex Evidence Pack

**Pause · English contest preview** · [Run locally](../README.md) · [Judge guide](judge-guide.md) · [Demo](demo-script.md) · [P1 safety checks](05-test.md#p1) · [P1 verification](phase-one-verification.txt) · [L07 results](05-test.md#l07) · [L07 verification](local-verification.txt) · [J06 verification](judge-verification.txt) · [R05 verification](verification.txt)

Understand and Automate follow the supplied brief. The names of stages 02–07 remain provisional. Status describes observed work, not contest certification.

| Stage | Evidence and status |
| --- | --- |
| [01 Understand](01-understand.md) | Problem framing, user hypotheses, sources and consequences. No invented interviews. |
| [02 Define](02-define.md) | Three risk states, eight escalation rules and acceptance gates A1–A7. |
| [03 Design](03-design.md) | Client and server boundaries, failure handling, accessibility and design revisions. |
| [04 Build](04-build.md) | Eight feature commits, R05 refinements and the J06 explanation of risk triggers. L07 adds a separate on-device comparison. P1 hardens the inputs and cloud responses. |
| [05 Test](05-test.md) | 216 passing Node checks, real MiniLM comparisons and two browser targets. [Human comprehension check](comprehension.md) pending. |
| [06 Review](06-review.md) | Safety, privacy and accessibility findings, mitigations and residual risks. |
| [07 Ship](07-ship.md) | Local ZIP preview built and tested after extraction. Full release criteria still open. |
| [08 Automate](08-automate.md) | P1 adds offline and response rejection tests to the release workflow. Check the [hosted result for the submitted commit](https://github.com/ProBzPlayz/Pause/actions/workflows/verify.yml). |

## Trace the work

- [Codex sessions](codex-sessions.md) and [model usage](model-usage-log.md)
- [Initial implementation](04-build.md) · [Core fixes](../lib/core.ts) · [provider failure tests](../tests/provider.mjs) · [browser checks](../scripts/browser.mjs)
- Synthetic captures from the local preview — [input](screenshots/input.png), [mobile input](screenshots/input-mobile.png), [report](screenshots/report.png), [mobile report](screenshots/mobile.png), [local AI](screenshots/local-ai.png), [cloud unavailable](screenshots/fallback.png), [missing model](screenshots/phase-one.png)

## Entry instructions

After meaningful work, append the relevant stage record in the same change. Include the objective, actual decision, traceable artifact, observed result, failed attempts, verification gaps and follow-up. Cross-link the session and model records. Mark unobserved settings as unknown. Distinguish plans from results. Use only synthetic inputs and reviewed captures. Never include private user content, provider payloads or secrets.
