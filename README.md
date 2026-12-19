# Pause

**Before you respond, pause.** Paste a message or address, or read a screenshot on your device. Pause identifies what you may be asked to do, points to the wording behind each concern and suggests an independent way to check.

[![Verify Pause](https://github.com/ProBzPlayz/Pause/actions/workflows/verify.yml/badge.svg)](https://github.com/ProBzPlayz/Pause/actions/workflows/verify.yml)

[Five-minute judge guide](evidence/judge-guide.md) · [Run the preview](#run-the-preview) · [Demo script](evidence/demo-script.md) · [Evidence Pack](evidence/README.md) · [Safety contract](evidence/02-define.md) · [MIT](LICENSE)

![Pause input screen with the message box and synthetic examples](evidence/screenshots/input.png)

## Run the preview

The contest build is an English-language preview for one person on a local machine. Use **Node.js 24** and a current browser. No API key is needed.

**From the packaged release**, extract the whole folder, run `node start.mjs` inside it and open [127.0.0.1:3434](http://127.0.0.1:3434). No package installation is required. Stop with Ctrl+C. The [verification workflow](https://github.com/ProBzPlayz/Pause/actions/workflows/verify.yml) is configured to attach a preview ZIP and checksum to successful main builds.

**From source**, install from the lockfile and start the local development server.

```sh
git clone https://github.com/ProBzPlayz/Pause.git
cd Pause
npm ci --ignore-scripts
npm run dev
```

Open [127.0.0.1:3000](http://127.0.0.1:3000). To run a production build use `npm run build`, then `npm start`. OCR files are prepared from the installed packages before development and production builds.

## See what happens when AI fails

1. Choose **Delivery text** and **Check message**. Compare the payment request with the deadline highlighted in the report.
2. Expand **Optional AI explanation**. Read the disclosure. With AI disabled, **Agree and explain once** contacts only the local server. The unavailable notice appears and the same report remains usable.
3. Preview **Share result**. Only the generated summary is offered to the system share sheet or clipboard. Use **Check another message** to clear the report.
4. Compare **Meeting reminder** with a bare link such as `https://shop.example`. Neither result verifies a sender.

<img src="evidence/screenshots/mobile.png" alt="Mobile payment warning with evidence and guidance" width="320"> <img src="evidence/screenshots/fallback.png" alt="The Core report remains available after the optional request fails" width="435">

## How it works

| Component | Responsibility |
| --- | --- |
| [Input](app/Input.tsx) | Up to 10,000 characters or a single PNG/JPEG up to 5 MiB and 12 MP. English OCR runs locally. Review and correct the extracted text. |
| [Pause Core](lib/core.ts) | Deterministic pattern matching, grounded excerpts, risk state, limits and next action. Submitted links are never fetched. |
| [Validation](lib/safety.ts) | Check the local report and allow only approved additions tied to existing evidence. |
| [Provider adapter](lib/provider.ts) | Optional server-only choice of explanatory phrasing. The model cannot change severity or instructions. |
| [Portable server](scripts/serve.mjs) | Serve only packaged assets and the bounded explanation route on loopback. No upload service or database. |

**High risk** indicates a strong warning pattern. **Needs verification** covers uncertainty and incomplete evidence. **Low apparent risk** is limited to a small set of ordinary scheduling messages. Pause can miss deceptive requests and can flag genuine messages. It cannot authenticate a sender or inspect a destination. Check independently through a familiar app or saved contact.

## Privacy and optional AI

Remove personal details first. Pause does not keep a message history. The original input, screenshots and OCR text stay in the browser. Clearing releases the current view. Clipboard history and receiving apps can retain summaries.

AI is off by default. For a private local trial, review provider terms and costs, copy [.env.example](.env.example) to `.env.local`, and set the exact loopback origin, a server-side OpenAI key, a Chat Completions model supporting strict structured output and `PAUSE_AI=enabled`. Restart the Next server. Never commit local configuration. The portable server uses process environment variables and sets its own origin.

After one-time consent the browser submits category codes. OpenAI receives predefined wording choices, which can reveal the topic. If the request times out or fails validation the original Core guidance stays visible. Live provider behavior is unverified. The cooldown and attempt cap are process-local. Do not expose paid processing publicly.

## Verify and contribute

Run `npm test` for the synthetic checks. With Google Chrome installed, `npm run verify` also type-checks, builds, packages and runs both browser targets. Run `npm run pack` after a production build to regenerate the portable folder named in `dist/latest.txt`. The packer reads Git HEAD for traceability. In a source archive without Git, set `PAUSE_REVISION` to the source commit hash.

Read [AGENTS.md](AGENTS.md) before changing the project. After meaningful work, update the relevant [stage](evidence/README.md) with the decision, actual checks, artifact links and remaining gaps in the same change. Record Codex work in the [sessions](evidence/codex-sessions.md) and [model log](evidence/model-usage-log.md). Use synthetic examples only. Distinguish recorded observations from planned checks.
