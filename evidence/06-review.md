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
