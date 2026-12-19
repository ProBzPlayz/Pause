# 06 Review (provisional)

## Entry template

- Date and reference — [date, session or issue]
- Objective — [question or acceptance criterion]
- Findings, severity and disposition — [details]
- Observed outcome — [actual result and supporting evidence]
- Verification — [method, result and gaps]
- Artifacts — [relative links, commit or run URL]
- Follow-up — [open questions or planned work]

## R05 — Safety findings

- High. A newline could disconnect a deadline from a payment. Match normalized text while retaining original offsets for evidence. Preserve separate secrecy and danger observations.
- High. Explicit remote control and urgent file requests lacked useful warnings. Added device cues, guidance and tests.
- Medium. Deep subdomains were treated as deception. Narrowed the heuristic to selected misleading prefixes, user info and common shorteners. A bare URL remains unverified.
- Residual. Keyword boundaries, negation, quoted text, non-English input and contextual links remain imperfect. A matched H rule can still be a false positive. Low apparent risk requires a narrow full-string scheduling pattern and never applies to images or URLs.

### AI and costs

The model receives reviewed wording options only. The category sequence can still disclose the topic. Require explicit consent and exact loopback origin. Bound request and response streams, reject redirects, sanitize errors, and enforce a six-second deadline, five-second cooldown and 30 attempts per handler instance. A restart resets these limits. This is designed for a local demo only. Keep paid access disabled on shared deployments pending a shared quota and retention review.

### Browser and image handling

- Review found no pre-decode pixel cap in B04. Added bounded PNG and JPEG header parsing, a second decoded size check and cancellation. This cannot eliminate decoder resource risk. Restrict file sizes and terminate stale work.
- Fixed wrapping of evidence numbers observed at mobile width. Added local fonts, focus after input errors, help and plain-language summaries. Maintain an inline paired evidence list instead of exposing the entire submitted message again.
- Screen reader and participant review remain pending. Do not describe automated checks as human validation.

### Ship decision

The local contest preview is appropriate for synthetic demonstrations. The remaining safety and research gaps are [tracked by gate](05-test.md). A production release still requires live integration review, user comprehension evidence and wider accessibility and language testing. The deployment deliberately uses the local server instead of the proposed public paid endpoint. A local dependency audit is a point-in-time check only.

### J06 — Context and explanations

The initial rules confused file transfers with payments and software or discount codes with access credentials. They also missed PIN disclosures, identity checks under pressure and some currency requests. After the first revision all original 20 cases matched. A second round matched eight of ten before fixes. Direct password demands and voucher purchases still slipped through. The new local explanation identifies the combination or specific request behind the high-risk decision. It is kept outside the AI envelope. Broad English pattern matching still has edge cases. A numeric request can be ambiguous, and a warning is not a sender verdict.

## L07 · Reject ambiguous advice

The provider adapter previously read the first choice even if an envelope contained multiple candidates. It now rejects multiple choices, tool requests, legacy function requests, refusals and unfinished completions before validating reviewed wording. [Synthetic response tests](../tests/provider.mjs) exercise these cases. No live provider was contacted.

The on-device comparison has no access to a report setter. Scores may be wrong even when well formed. Never turn them into an authenticity estimate or a risk decision. A negated bank change, a waived job deposit and an unrelated maths example exposed overmatching. Added context vetoes and retained counterexamples. Ordinary messages, quotations and indirect speech can still be misunderstood. Firmware, browser extensions and a compromised app origin are outside these checks. The integrity checks detect changed assets against a trusted worker, not compromise of the entire release. See [L07](codex-sessions.md#l07).

## P1 · Safety hardening

[Session](codex-sessions.md#p1) · [Input behavior](03-design.md#p1--preserve-the-source-of-each-observation) · [Test results](05-test.md#p1)

| Observed problem | Change | Residual risk |
| --- | --- | --- |
| Invisible formatting split sign-in and payment cues. Direction controls could also distort an excerpt. | [Input preparation](../lib/review-input.ts) folds selected characters and maps evidence back to the input. The UI strips hidden control marks. | English keyword checks can still miss unfamiliar scripts, spacing, slang or layout. |
| A denial could hide a new demand. A number of photos could resemble money. | Scope the relevant wording before calling the unchanged Core engine. Include distinct credential names when an earlier warning masks the requested one. | Quoted or forwarded conversations, long-distance references and other negations remain ambiguous. |
| Model similarity could favor a protective instruction or an ordinary meeting code. | Additional [context checks](../lib/patterns.ts) can veto these matches. The local worker still has no report setter. | A well-formed similarity score is not proof of meaning. |
| A JSON parser could silently accept the last of two keys. A non-JSON response could contain valid JSON. | [Shared reader](../lib/bounded-json.ts) rejects duplicates, invalid UTF-8, wrong media types and over-budget bodies. [Server](../lib/provider.ts) checks the destination host and validates the response envelope before the existing inner schema. | These checks assume a trusted application origin and local machine. |
| A stalled adapter could ignore the abort signal. Browser code followed redirects and read unbounded responses. | Set a total six-second server deadline, race stalled connections and cancel stalled readers. [Client](../app/page.tsx) rejects redirects, omits credentials, caps responses at 16 KiB and keeps its eight-second limit. | Ending the wait cannot guarantee a third party stops processing an already sent request. |

The client still sends only categories after consent. The request and provider response budgets are 1 KiB and 64 KiB respectively. Use the [synthetic tests](../tests/provider.mjs) to reproduce the behavior. No live provider data or secrets were used.

## P2

[Design](03-design.md#p2) · [Test results](05-test.md#p2) · [Model record](model-usage-log.md#p2)

A reader could mistake a model similarity for a new risk decision. The comparison now labels a possible pattern and shows an alternative and a verification question together. The cloud control discloses its limited wording choices before consent. The accepted note is visually separate. It cannot change the shared summary. A short sample such as “Hi” is labeled as a sample when Core cannot identify a request. It is weak context, never proof of safety.

Compared `lib/core.ts`, `lib/review-input.ts` and `lib/safety.ts` with fa287ca. All three are unchanged. Synthetic automation cannot establish that someone under pressure understands the distinction. Run the [comprehension exercise](comprehension.md), check physical phones, native clipboard behavior, Cmd+Enter and assistive technology manually. The cloud success case was simulated. No live provider or paid API validation is claimed.

## P3

[Contract](02-define.md#13-acceptance-criteria) · [Observed output](phase-three-verification.txt) · [Session](codex-sessions.md#p3)

| Gate | Evidence and limits |
| --- | --- |
| A1 · response | [Contract fixtures](../tests/contract.mjs) and real local OCR exercised. Fixture transcriptions are distinct from image tests. |
| A2 · fallback | [Same-input replay](05-test.md#p3), missing model, provider failure and rejection checks passed. Cloud replies were simulated or the provider was disabled. |
| A3 · calibration | Automated escalation and contrast cases passed. A caution quoting a credential request can still receive High risk. The summary now acknowledges that it may be a warning. |
| A4 · privacy | Six synthetic local sessions, inert links, share previews and intercepted requests checked. Live provider retention and the behavior of other apps remain unverified. |
| A5 · comprehension | **Open.** No participant outcomes. Use the [consent protocol](comprehension.md). |
| A6 · recovery | Browser checks covered unreadable input, image limits, corrections and cancellation. OCR can still misread words. |
| A7 · repeatability | Deterministic and browser assertions passed. Physical phones and manual assistive technology review remain open. |

The simulated failure removes only the model file. It does not show that the entire application can first load without a network, or that users will understand the recommendation. The reference bank remains small and English only. Keep the release labeled a contest preview.
