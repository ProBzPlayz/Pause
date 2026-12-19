# Review Pause in five minutes

[Download the runnable ZIP](https://github.com/ProBzPlayz/Pause/releases/download/v0.1.0-preview.1/Pause-preview.zip). Extract it, open a terminal in the folder with `start.mjs` and run `node start.mjs` using Node.js 24. Open the printed address. No API key is needed. [Submission overview](submission.md).

**Decision to examine** — Can someone still see what to avoid, why and how to verify independently when the explanation service fails?

**Start with the [64-second captioned walkthrough](pause-demo.mp4)**. At 24 seconds, the same input is replayed with the local model file missing. At 32 seconds, a new payment message is checked with the loaded page offline. The [transcript](demo-script.md) includes reproduction steps.

## 1. Run the contrast test

Start with **New number** → **Check message** → **Look for patterns**. Compare the [local result](screenshots/local-ai.png) to “Hi Mum, my new phone has a much better camera.” In the first case the model adds a contact-change hypothesis. In the second, a competing everyday example wins. The risk state comes from Core in both cases. No API key is involved. Check the [misses and false suggestions](05-test.md#l07) before interpreting the numbers.

Use the [preview instructions](../README.md#run-the-preview). No API key is necessary. Start with the examples below. Do not use real messages or credentials.

| Paste this synthetic text | Expected state | Reason to look for |
| --- | --- | --- |
| Transfer the file now | Needs verification | An urgent file transfer alone does not establish a money request. |
| Transfer the fee now | High risk | The combination of payment and pressure drives the warning. |
| Please share the source code | Needs verification | The wording does not establish a request for sign-in credentials. |
| Please share the six-digit PIN | High risk | Asking someone to reveal a sign-in secret is enough to escalate. |

On the final example, note the explanation and the proposed action. Open **Optional cloud explanation** and request the extra wording with the service disabled. Compare the report before and after. Check that **Share result** omits original excerpts. No account or external model is required for this demonstration. See the [visual walkthrough](demo-script.md).

## 2. Inspect the evidence

| Question | Where to verify |
| --- | --- |
| Did understanding drive implementation? | [User stories](01-understand.md) → [escalation rules](02-define.md) → [client and provider boundaries](03-design.md) → [Core](../lib/core.ts). |
| How did Codex influence decisions? | The owner specified the risk floors. Codex translated them into synthetic counterexamples, detected mistakes on both sides of the threshold, then changed the rule logic. Compare the [test-only revision](https://github.com/ProBzPlayz/Pause/commit/b1dbcd0) with the [repair](https://github.com/ProBzPlayz/Pause/commit/8e5708a). |
| What was measured? | [Judge cases](../tests/judge.mjs), [server failures](../tests/provider.mjs) and [browser snapshots](../scripts/browser.mjs). The browser compares the visible report, including the high-risk explanation, through rejected responses. |
| What was deliberately kept deterministic? | Classification, evidence selection, warnings, test oracles, browser checks and packaging. On-device AI compares meanings and can abstain. The cloud option selects approved wording. Neither can change the report’s risk decision. [Model log](model-usage-log.md) separates product and engineering roles. |
| Can another reviewer reproduce the work? | [Full build instructions](../README.md#verify-and-contribute), [run history](https://github.com/ProBzPlayz/Pause/actions/workflows/verify.yml), [release procedure](07-ship.md). |

## 3. Reproduce the failure before the fix

From a full Git checkout at the project root with Node 24, run these commands individually. The baseline test intentionally returns a nonzero status. The separate worktree keeps your main checkout unchanged.

```sh
git worktree add --detach ../pause-baseline b1dbcd0
npm --prefix ../pause-baseline ci --ignore-scripts
node --test ../pause-baseline/tests/judge.mjs
npm ci --ignore-scripts
node --test tests/judge.mjs
```

The first 20 cases had nine mismatches before repair. A later ten-case probe exposed two more. A final 12-case challenge exposed a missed countdown. The final 44 cases also include two duration controls. These cases became regression tests after the fixes. They are not a held-out benchmark, estimates of scam prevalence or evidence of how users behave.

### P1 · Review the new safety cases

Compare “You should not share your login code” with “Read the verification code back to me.” Expect **Needs verification** for the warning and **High risk** for the request. The [missing-model screenshot](screenshots/phase-one.png) shows the latter after a simulated 404 for the model file. The [browser test](../scripts/browser.mjs) checks the report before and after that failure, then evaluates new text offline.

The initial [test-only revision](https://github.com/ProBzPlayz/Pause/commit/70897fb) had 29 failing checks out of 43. Run `node --test tests/phase-one.mjs` on the current checkout to include the expanded cases. See the [results](05-test.md#p1) and [limitations](06-review.md#p1--safety-hardening).

## 4. Compare the phone and desktop reports

Check **Delivery text**. Find the safest next step beside the [desktop evidence](screenshots/report.png) and before the [mobile evidence](screenshots/mobile.png). Can you trace each finding to the words that triggered it? Compare that evidence with the [on-device comparison](screenshots/local-ai-mobile.png) for **New number**. Look for the alternative explanation and the question about a saved contact.

Expand **Optional cloud explanation** → **Review the wording options** to see the possible additions before deciding whether to send any categories. The [browser checks](05-test.md#p2) simulate an accepted reply and check that the added wording is separate and excluded from sharing.

## 5. Inspect a repair

“If anyone asks you to send a login code, report it.” The [first run](phase-three-verification.txt) included a misleading local comparison on this protective example. Compare the [tests first](https://github.com/ProBzPlayz/Pause/commit/3793ed1) with the [repair](https://github.com/ProBzPlayz/Pause/commit/fe9f202). The local comparison now abstains. Core still flags the embedded action as high risk, and the report explains the ambiguity. See the [remaining miss](05-test.md#p3) and [release gate status](06-review.md#p3).

## 6. Check the limits

The same engineering agent performed this critique. No independent human evaluation is claimed. The five-person [comprehension exercise](comprehension.md), live provider trial and manual assistive technology review remain open. No paid model was exercised during the judge probe. See the [known risks](06-review.md).
