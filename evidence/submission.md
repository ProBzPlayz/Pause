# Pause · Before you respond

[Download the runnable ZIP](https://github.com/ProBzPlayz/Pause/releases/download/v0.1.0-preview.1/Pause-preview.zip) · [64-second demo](pause-demo.mp4) · [Offline walkthrough](https://github.com/ProBzPlayz/Pause/releases/download/v0.1.0-preview.1/Pause-demo.html) · [Evidence Pack](README.md) · [AGENTS.md](../AGENTS.md)

Pause helps people decide what to do before they click, pay, share information or reply. Paste an English message or link, or review text extracted from a screenshot. Pause Core explains the apparent request, highlights the wording behind its findings and suggests an independent check. It cannot verify the sender. An optional on-device model can add a possible interpretation and a question to ask. It cannot change the warning.

## Reproduce the difference

Use Node.js 24. Extract the ZIP, run `node start.mjs` from its folder and open the printed address. No npm install, account or key is required.

1. Choose **New number** → **Check message**. Core recommends verification through a contact you already trust.
2. Choose **Look for patterns**. MiniLM identifies a possible contact change. A broken phone is also a plausible explanation.
3. Compare the [same example during a simulated model outage](screenshots/replay-failure.png). The [browser test](../scripts/browser.mjs) checks the report fields and then evaluates a fresh payment request offline. The demo uses a loaded page, not an offline first launch.
4. Try **Delivery text**. Look for the two literal cues and safest next step. Preview sharing without sending. The synthetic original is omitted.

## How to judge the work

| Criterion | What to inspect |
| --- | --- |
| Lifecycle coverage and depth · 30 | [Eight stages](README.md), from [user hypotheses](01-understand.md) and [release criteria](02-define.md) to the [publication workflow](../.github/workflows/verify.yml). The six middle names are project labels. |
| Codex capability use and fit · 25 | [Test-only change](https://github.com/ProBzPlayz/Pause/commit/3793ed1) → [repair](https://github.com/ProBzPlayz/Pause/commit/fe9f202) → [same-message replay](https://github.com/ProBzPlayz/Pause/commit/aa6fa06). See [session records](codex-sessions.md). |
| Model and reasoning-effort discipline · 20 | [Engineering model, reported effort and verification limits](model-usage-log.md#final-review). The same local encoder was tested with three different reference banks. [One miss remains](05-test.md#p3). |
| Working result and engineering craft · 15 | [Final verification](final-verification.txt), [packaging tests](../tests/release-assets.mjs), [privacy and fallback boundaries](06-review.md#p3) and [checksum](https://github.com/ProBzPlayz/Pause/releases/download/v0.1.0-preview.1/Pause-preview.zip.sha256). |
| Problem worth solving and originality · 10 | [Why the decision is hard](01-understand.md) and [why safe guidance survives AI failure](03-design.md#p3). |

**Limits.** Synthetic tests do not establish detection accuracy or human understanding. The [five-person study](comprehension.md), physical-device and manual assistive technology checks, and live cloud-provider trial remain open. Cloud explanations are disabled by default. This is an English contest preview.
