# Pause

**Before you respond, pause.** Paste a message or address, or read a screenshot on your device. Pause identifies what you may be asked to do, points to the wording behind each concern and suggests an independent way to check.

[![Verify Pause](https://github.com/ProBzPlayz/Pause/actions/workflows/verify.yml/badge.svg)](https://github.com/ProBzPlayz/Pause/actions/workflows/verify.yml)

[**Download the runnable ZIP**](https://github.com/ProBzPlayz/Pause/releases/download/v0.1.0-preview.1/Pause-preview.zip) · [Watch the 64-second demo](https://raw.githubusercontent.com/ProBzPlayz/Pause/v0.1.0-preview.1/evidence/pause-demo.mp4) · [Five-minute judge guide](evidence/judge-guide.md) · [Run the preview](#run-the-preview) · [Demo script](evidence/demo-script.md) · [Evidence Pack](evidence/README.md) · [Safety contract](evidence/02-define.md) · [MIT](LICENSE)

![Pause input screen with the message box and synthetic examples](evidence/screenshots/input.png)

## What happens when AI fails?

**One synthetic message, two runs.** “Hi Mum, my phone is broken so please save this new number instead.” Core recommends a check through a saved contact. The local model can add a reason to question the change. We replayed the same message with the model file returning a simulated 404.

| [On-device comparison available](evidence/screenshots/replay-match.png) | [Model file unavailable](evidence/screenshots/replay-failure.png) |
| --- | --- |
| ![MiniLM suggests a possible contact change and a question to ask](evidence/screenshots/replay-match.png) | ![The comparison stops and Core remains available](evidence/screenshots/replay-failure.png) |

The [browser checks](scripts/browser.mjs) compared risk, summary, evidence, limitations and guidance. All stayed identical. A new offline payment request still produced a warning. See the [test record and remaining miss](evidence/05-test.md#p3).

## Run the preview

The contest build is an English-language preview for one person on a local machine. Use **Node.js 24** and a current browser. No API key is needed.

**From the [contest prerelease](https://github.com/ProBzPlayz/Pause/releases/tag/v0.1.0-preview.1)**

1. Download [Pause-preview.zip](https://github.com/ProBzPlayz/Pause/releases/download/v0.1.0-preview.1/Pause-preview.zip). It includes local AI and English OCR. The automatic source archives require a build.
2. Extract the ZIP and run `node start.mjs` from the folder containing that file. No npm install is required.
3. Open the printed address, normally [127.0.0.1:3434](http://127.0.0.1:3434). If the port is busy, use `node start.mjs 3435`. Stop with Ctrl+C.

[SHA-256 checksum](https://github.com/ProBzPlayz/Pause/releases/download/v0.1.0-preview.1/Pause-preview.zip.sha256) · [Download the offline walkthrough](https://github.com/ProBzPlayz/Pause/releases/download/v0.1.0-preview.1/Pause-demo.html) · [Submission evidence](evidence/submission.md)

The walkthrough opens as a local HTML file with eight captioned scenes. Use the ZIP to check new messages.

**From source**, use Node.js 24 and npm. This repository commits `package-lock.json`. The following commands match the install used in CI.

```sh
git clone https://github.com/ProBzPlayz/Pause.git
cd Pause
npm ci --ignore-scripts
npm run dev
```

Open [127.0.0.1:3000](http://127.0.0.1:3000). To run a production build use `npm run build`, then `npm start`. OCR files are prepared from the installed packages before development and production builds.

### Already using pnpm?

A fresh clone has no `pnpm-lock.yaml`, so `pnpm ci` cannot bootstrap it. For the reproducible setup, use the npm commands above in a clean checkout. If you already have a pnpm installation, update to the latest `main` and run `pnpm run dev`. The OCR preparation and release scripts now resolve nested dependencies from their parent packages. You do not need to enable dependency build scripts for this fix.

## Check a message

Paste English text or a link, or add a PNG or JPEG. You can also paste a screenshot into an empty message field in browsers that provide an image on paste. Review any extracted text before checking. Choose **Check message** or press **Ctrl+Enter** (**Cmd+Enter** on Mac).

The [desktop report](evidence/screenshots/report.png) puts your next step beside the evidence. The [phone layout](evidence/screenshots/mobile.png) puts the next step first. Each numbered finding pairs a short excerpt with what it may mean. **What remains unknown** explains what the check cannot establish. The share preview excludes excerpts and optional AI notes.

## Try the on-device AI

Choose **New number** → **Check message** → **Look for patterns**. Pause Core has already provided the risk level and next action. The second look can point to “new number”, explain why changing channels matters, give a benign interpretation and ask how to confirm the change. Compare with “Hi Mum, my new phone has a much better camera.” The comparison should stay quiet. Neither response verifies who sent the message.

[View the result](evidence/screenshots/local-ai.png) · [Inspect the comparison cases](evidence/05-test.md#l07) · [See the safety boundary](evidence/03-design.md#l07-boundaries)

The release includes the [MiniLM model and tokenizer](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/tree/1110a243fdf4706b3f48f1d95db1a4f5529b4d41). First-time **source builds** fetch pinned files from Hugging Face and check SHA-256 digests. Later builds can reuse the verified cache. To skip preparation locally set `PAUSE_SKIP_MODEL=1`. Core still works without these files. A release verification requires them.

## See what happens when the cloud service fails

1. Choose **Delivery text** and **Check message**. Compare the payment request with the deadline highlighted in the report.
2. Expand **Optional cloud explanation**. Read the disclosure. With cloud access disabled, **Agree and explain once** contacts only the local server. The unavailable notice appears and the same report remains usable.
3. Preview **Share result**. Only the generated summary is offered to the system share sheet or clipboard. Use **Check another message** to clear the report.
4. Compare **Meeting reminder** with a bare link such as `https://shop.example`. Neither result verifies a sender.

<img src="evidence/screenshots/mobile.png" alt="Mobile payment warning with evidence and guidance" width="320"> <img src="evidence/screenshots/fallback.png" alt="The Core report remains available after the optional request fails" width="435">

## How it works

| Component | Responsibility |
| --- | --- |
| [Input](app/Input.tsx) | Up to 10,000 characters or a single PNG/JPEG up to 5 MiB and 12 MP. English OCR runs locally. Review and correct the extracted text. |
| [Input preparation](lib/review-input.ts) | Match selected English wording and unusual formatting while keeping excerpts grounded in the submitted text. |
| [Pause Core](lib/core.ts) | Deterministic pattern matching, grounded excerpts, risk state, limits and next action. Submitted links are never fetched. |
| [Validation](lib/safety.ts) | Check the local report and allow only approved additions tied to existing evidence. |
| [On-device AI](app/SecondLook.tsx) | With consent, compare short English passages against examples of seven patterns and ordinary messages. Return at most one interpretation. No cloud account required. |
| [Provider adapter](lib/provider.ts) | Optional server-only choice of explanatory phrasing. The model cannot change severity or instructions. |
| [Portable server](scripts/serve.mjs) | Serve only packaged assets and the bounded explanation route on loopback. No upload service or database. |

**High risk** indicates a strong warning pattern. **Needs verification** covers uncertainty and incomplete evidence. **Low apparent risk** is limited to a small set of ordinary scheduling messages. Pause can miss deceptive requests and can flag genuine messages. It cannot authenticate a sender or inspect a destination. Check independently through a familiar app or saved contact.

## Privacy and optional AI

Remove personal details first. Pause does not keep a message history. The original input, screenshots and OCR text stay in the browser. Clearing releases the current view. Clipboard history and receiving apps can retain summaries.

The local comparison loads about 39 MB from the app only when requested. It considers up to the first five passages, each capped at 240 characters. It may miss paraphrases or misinterpret a negation. A score is never shown as a probability. Only a literal phrase plus reviewed language can appear. Reset clears the view and stops active inference.

The separate cloud provider is off by default. For a private local trial, review provider terms and costs, copy [.env.example](.env.example) to `.env.local`, and set the exact loopback origin, a server-side OpenAI key, a Chat Completions model supporting strict structured output and `PAUSE_AI=enabled`. Restart the Next server. Never commit local configuration. The portable server uses process environment variables and sets its own origin.

After one-time consent the browser submits category codes. OpenAI receives predefined wording choices, which can reveal the topic. If the request times out or fails validation the original Core guidance stays visible. Live provider behavior is unverified. The cooldown and attempt cap are process-local. Do not expose paid processing publicly.

## Verify and contribute

See the [safety review](evidence/06-review.md#p1--safety-hardening) and [missing-model example](evidence/screenshots/phase-one.png). Test “Read the verification code back to me” against “You should not share your verification code.” Only the first asks for a private sign-in detail.

Run `npm test` for the synthetic checks. With Google Chrome installed, `npm run verify` also type-checks, builds, runs real local inference, packages and runs both browser targets. After a build, use `npm run evaluate` to reproduce the synthetic comparison counts. Run `npm run pack` after a production build to regenerate the portable folder named in `dist/latest.txt`. The packer reads Git HEAD for traceability. In a source archive without Git, set `PAUSE_REVISION` to the source commit hash.

Read [AGENTS.md](AGENTS.md) before changing the project. After meaningful work, update the relevant [stage](evidence/README.md) with the decision, actual checks, artifact links and remaining gaps in the same change. Record Codex work in the [sessions](evidence/codex-sessions.md) and [model log](evidence/model-usage-log.md). Use synthetic examples only. Distinguish recorded observations from planned checks.
