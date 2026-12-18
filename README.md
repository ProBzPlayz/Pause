# Pause

Pause aims to help people evaluate suspicious messages, screenshots and links. Its deterministic foundation, Pause Core, must keep basic guidance available during AI failures.

## Updating evidence after meaningful work

Contributors and Codex sessions must follow [AGENTS.md](AGENTS.md). After a meaningful decision, implementation, test, review, release or automation change, update the corresponding [Evidence Pack stage](evidence/README.md) in the same change. Copy the entry template, describe what actually happened, link supporting artifacts and document verification gaps. Cross-link related stages instead of duplicating entries.

For Codex work, also update the [session record](evidence/codex-sessions.md) and [model log](evidence/model-usage-log.md). Record unknown settings as unknown. Use synthetic examples and sanitized captures only. Keep future plans clearly separate from completed work.

## Run locally

Use Node.js 24 and npm. From the repository root run `npm ci`, then `npm run dev`. Open http://localhost:3000. Run `npm test` for synthetic checks or `npm run build` followed by `npm start` for a production build. The dev and build commands prepare self-hosted English OCR assets from installed packages. No API key is required.

Try “Transfer the fee in ten minutes.” and compare with “Team lunch moved to noon.” The rules cover a limited English vocabulary. Both missed warnings and false alarms are possible. Check extracted text before submitting.

## Optional AI for local evaluation

AI is off by default. Review provider retention and cost settings before use. For a private local trial only, copy .env.example to .env.local, configure the exact origin, a server-side OpenAI key and a Chat Completions model supporting strict structured output, set PAUSE_AI to enabled and restart. Never commit the local file. The browser sends category codes only after opt-in. The model selects from fixed wording options. Categories may still reveal sensitive context. If unavailable, the local result remains.

Do not enable public paid access with the current per-process cooldown. Shared quotas, spending controls, host privacy review and live integration verification are outstanding. See [Build evidence](evidence/04-build.md).
