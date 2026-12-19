# Pause demo · 90 seconds

Use the [local preview](07-ship.md) with cloud access disabled. Use only the synthetic inputs below. Do not imply the provider is live.

| Time | Show | Explain |
| --- | --- | --- |
| 0–15 s | [Home](screenshots/input.png). New number → Check message → Look for patterns. | “Core gives guidance first. The local model flags a possible contact change. A phone replacement could explain it. Can I check with the person through a saved contact?” [See the comparison](screenshots/local-ai.png). |
| 15–35 s | Reset, choose Delivery text and check it. Point to the safe step and [two numbered findings](screenshots/report.png). | “It asks for payment and gives me ten minutes. I can check independently without using the sender’s link. The wording alone cannot tell me who sent it.” |
| 35–55 s | Check another message. Paste “Reply with your code now”. Compare the report before and after Optional cloud explanation → Agree and explain once. | “Cloud access is intentionally disabled in this demo. These findings were already available on this device. The [unavailable notice](screenshots/fallback.png) leaves the warning, evidence and next step intact.” |
| 55–70 s | Preview Share result without sharing. Reset and choose Meeting reminder. | “The preview leaves out my original message. Even a routine reminder cannot prove identity.” |
| 70–90 s | Paste the inert address `https://shop.example` then show the [automated checks](05-test.md). | “A URL alone needs verification. Pause never visits it. Tests also simulate delayed, unsafe and malformed AI responses.” |

Optional extension. Capture a synthetic message reading “Send money now” in an image. Paste it into the empty message field or upload it, check the extracted words and correct them before submitting. No real message or credentials are needed.

**Rehearsal record.** Browser automation exercised the example flow, local OCR, sanitized preview, unavailable notice, rejection paths and reset. The timings above are presentation guidance. They are not measurements from a human study.
