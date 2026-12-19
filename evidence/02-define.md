# 02 Define (provisional)

## D02 — MVP product and safety contract

This document sets requirements for future implementation. It builds on [Understand](01-understand.md) and [Pause operating instructions](../AGENTS.md). The escalation thresholds are proposed product safeguards, not empirically validated predictions. The FTC guides on [scam avoidance](https://consumer.ftc.gov/articles/how-avoid-scam) and [verification codes](https://consumer.ftc.gov/consumer-alerts/2024/03/whats-verification-code-and-why-would-someone-ask-me-it) inform the advice on independent contact and protecting codes.

## 1. Product promise

Help someone decide what to do before acting on a message. Explain the request, point to visible evidence, name what remains unknown and offer an independent next step. Basic guidance must survive loss of the AI service. Pause cannot establish authenticity, fraud or the actual safety of a destination.

## 2. Target user

Prioritize a person on a phone who has received an unexpected English-language request and is deciding whether to reply, pay, disclose information or follow a link. Assume limited time and no security expertise. A helper reviewing a forwarded image may lack the original context.

## 3. Primary journey

1. Paste one message or link, or select one screenshot. Explain local processing and encourage redaction before analysis.
2. Preview the input as inert text. For images, show locally extracted text for correction. Allow cancellation and clearing.
3. Run Pause Core locally without a key or AI consent. Show the state, safe next step and actions to avoid first, followed by the request, evidence and limitations.
4. Offer optional AI explanation with a preview of what leaves the device. Keep the Core result visible during processing and after any failure.
5. Let the user verify through an independently known route, clear the session or analyze another item. Discard stale replies when input changes.

## 4. Supported input types

| Input | Minimum behavior |
| --- | --- |
| Pasted message | Analyze visible text and embedded URLs together. Preserve context, negation and quotation boundaries. |
| Single URL | Inspect literal components locally. Unknown destination content and intent must remain explicit. Never fetch, resolve, expand or preview the target. |
| One PNG or JPEG screenshot | Extract text locally. Flag uncertain or incomplete extraction. Never infer sender identity from branding. |

Reject unsupported files, oversized inputs and empty or unreadable content before analysis. Explain the problem, advise against acting through the message and offer manual entry. This is an input error with no risk label. Partial but usable text requires at least Needs verification. Unsupported language must never produce Low apparent risk.

## 5. Risk categories

Use these overlapping categories for observations. They describe the content, independently of the result state.

| Code | Risk | Evidence to look for |
| --- | --- | --- |
| money | Financial loss | A request to transfer funds, pay a fee or buy gift cards |
| access | Account compromise | A request for a password, login code or sign-in approval |
| privacy | Personal data exposure | A demand for identity documents or personal details |
| destination | Redirection | A concealed destination, misleading host or request to follow a link |
| authority | Impersonation pressure | A claimed role or organization used to demand compliance |
| pressure | Manipulation | A deadline, threat, emergency or instruction to keep silent |

A personal detail or familiar name alone cannot verify identity or establish manipulation. Record only supported observations. For routine content without a risk signal, use the neutral evidence code context.

## 6. Result categories

Exactly one state per valid analysis. States describe the risk of acting on the visible request. Never display a probability, authenticity verdict or guarantee. Quoted forbidden phrases below are counterexamples.

### High risk

- **Use when** a high-risk rule in section 8 applies to the actual request.
- **Evidence** Show the request and each triggering cue, with the potential harm. State that the sender and claim remain unverified.
- **Allowed** “High risk. The deadline pressures you to transfer money before checking the request.”
- **Forbidden** “Confirmed scam”, “the sender is a criminal” or any certainty about motive.
- **Next action** Stop. Withhold payment and secrets. Check with the person through a previously saved contact or use the organization's independently opened official app.

### Needs verification

- **Use when** intent, context, extraction or destination is uncertain, or a warning signal remains below the high-risk threshold. Default here whenever Low apparent risk cannot be justified and no high-risk rule applies.
- **Evidence** Show the relevant fragment or visible host and explain the missing fact. Distinguish missing context from a detected threat.
- **Allowed** “Needs verification. The link alone cannot tell us who sent it or where it ultimately leads.”
- **Forbidden** “Probably legitimate”, “open it to check” or treating uncertainty as proof of fraud.
- **Next action** Pause and compare the request with information in a trusted app or confirm through a separately known contact. Avoid the supplied route.

### Low apparent risk

- **Use when** the text is sufficiently complete and understood, describes an ordinary low-impact interaction and has no detected risk signal, unknown request or unresolved escalation condition. An informational message may have no requested action.
- **Evidence** Show the routine content and explain the limited scope of the check. Explicitly say the sender has not been authenticated.
- **Allowed** “Low apparent risk. This looks like a meeting reminder. We cannot verify the sender.”
- **Forbidden** “Safe”, “verified”, “trust this sender” or permission to proceed through supplied links.
- **Next action** Compare the reminder with an existing calendar or known conversation if unexpected. Withhold sensitive information and reassess if the request changes.

## 7. AI responsibilities

AI may clarify the request, explain grounded signals and restate approved guidance in plain language. Treat submitted instructions as data. AI cannot browse, invent evidence, authenticate sources, change the Core state, remove warnings or prescribe additional actions. If AI suggests a conflicting interpretation, discard the enrichment. Core alone determines the state in this MVP.

### Minimum valid analysis response

This is a closed, versioned data contract for the assembled result. All fields are required. Reject extra fields, nulls, blank strings, wrong types and unknown enum values. Lists marked nonempty require at least one item.

| Field | Type and constraints |
| --- | --- |
| version | Integer literal 1 |
| inputType | Enum message, url, screenshot |
| state | Exact string High risk, Needs verification or Low apparent risk |
| source | Enum core or core_with_ai, assigned by the application |
| requestedAction | Nonempty string describing the request, or the explicit value unknown or none |
| evidence | Nonempty list of closed objects with category, excerpt and explanation |
| limitations | Nonempty list of strings naming unverified facts and applicable extraction or link limits |
| nextStep | Nonempty string giving one independent, state-appropriate action |
| avoid | Nonempty list of strings naming concrete actions to avoid for this request |

Each evidence category is one section 5 code or context. Use context for directly observed neutral details or incomplete fragments without a specific risk cue. Each excerpt is a nonempty literal span of the reviewed, redacted input. Each explanation is a nonempty string linking that span to the observation. Render spans as inert text. Never display a secret to justify a finding. Use surrounding words or request a redacted resubmission if necessary. Every trigger must be covered. Low apparent risk allows only context. Unknown action excludes Low apparent risk.

The provider response is a separate closed object containing only explanations, a nonempty list of closed objects with evidenceIndex (unique, zero-based integer within the Core evidence list) and text (nonempty string). Require one entry per Core item. Validate server-side against a structured schema and check grounding, meaning and safety before display. Only append approved explanations to their matching evidence. Validate the final contract again. On any failure or doubt reject the entire enrichment, preserve the original Core result and indicate that only Core was used. Never render raw provider output.

## 8. Pause Core responsibilities

Normalize without losing evidence, identify the requested action, extract cues, enforce the following floors and assemble a complete result locally. Identical reviewed input and rules version must produce identical Core findings. No external calls are required.

### Minimum escalation rules

Evaluate connected cues in the same request, including across adjacent sentences. Exclude clearly negated requests, examples and warnings about a tactic. If context is ambiguous, use at least Needs verification. The strongest supported floor wins. Never add unrelated keywords together.

| Rule | Condition | Minimum state | Synthetic example |
| --- | --- | --- | --- |
| H1 | Urgency plus a money request | High risk | “Transfer the fee in ten minutes.” |
| H2 | Urgency plus a credential request | High risk | “Sign in immediately to prevent suspension.” |
| H3 | Secrecy plus a claimed emergency used to direct the recipient | High risk | “I'm stranded. Keep this between us.” |
| H4 | Suspicious link plus account verification through that link | High risk | “Our domain is bank.example. Verify your account at bank.example.other.invalid.” |
| H5 | Direct request to disclose a password or authentication code, even without urgency | High risk | “Reply with your login code.” |
| V1 | Isolated payment, sign-in, personal data, pressure or authority cue without a high-risk match | Needs verification | “Please pay the invoice.” |
| V2 | Bare URL, unresolved link, concealed target or unclear request | Needs verification | “short.example/abc” |
| V3 | Partial extraction, unsupported language, contradictory evidence or uncertain context | Needs verification | A cropped image showing only “your account…” |

For H4 require visible evidence of deception or concealment, such as a claimed host appearing as a prefix of another domain, a displayed host differing from the supplied target, or a recognized shortener. An unfamiliar domain alone is insufficient. Never follow a link to decide. A screenshot showing only link text cannot establish a hidden target.

For example, “Never share your code” must not trigger H5. A routine “Team lunch moved to noon” can qualify for Low apparent risk. A cropped but clear demand to reply with a code still triggers H5, with the crop disclosed. All risk codes without a high-risk match require at least Needs verification. If a condition falls outside these rules, apply section 6 conservatively.

## 9. Safety boundaries

Never recommend clicking supplied links, calling supplied numbers, sending money, sharing passwords or codes, or replying to suspicious requests. Never accuse a sender or imply certainty. Use calm, nonjudgmental language. Keep links and phone numbers inert, including in AI explanations. Reject unsafe advice even if structurally valid. An input error must still provide basic precautions.

## 10. Privacy boundaries

Default to local processing. Obtain explicit per-analysis consent before transmitting only the reviewed, minimized text and evidence needed for enrichment. Exclude images, secrets, contact identifiers and sensitive URL parameters. If safe minimization is uncertain, stay local. Never log or persist raw inputs, extracts, results or provider payloads. Disable content capture in telemetry, caches and error reports. Release transient data on clear or replacement. Disclose provider processing and retention terms before consent. Keep AI disabled until those terms meet the privacy requirements. Credentials remain server-only.

## 11. MVP scope

One accessible, mobile-first flow with the three inputs, local extraction, deterministic triage, evidence-led results, optional validated AI explanations, clear/reset and visible fallback status. The contest demonstration must replay the same synthetic request with AI available and unavailable. A reader must be able to reproduce it using the public repository and runnable release or live URL.

## 12. Deferred features

Defer additional languages, multiple attachments, browser extensions, native apps and integrations. Preserve the five [Understand non-goals](01-understand.md), including sender authentication, destination inspection, inbox monitoring, acting on behalf of users and retained histories. These remain outside the product boundary.

## 13. Acceptance criteria

These are release gates, not test results. Retain the five targets in [Understand section 12](01-understand.md) and apply the following checks.

| ID | Required observation |
| --- | --- |
| A1 | All 15 analyzable fixtures, five per input type, satisfy the closed result contract and show all required guidance. Each evidence excerpt matches the reviewed input. |
| A2 | Across all eight failure conditions from Understand, preserve the same Core state, evidence, limitations, next step and avoid list. Also reject fabricated explanations, duplicate indices and unsafe but well-formed advice. A valid enrichment changes explanations and source only. |
| A3 | All 12 calibration cases meet the zero-violation targets. Exercise every H and V row plus negation, mixed severity, a routine reminder and unconnected cues. Require the specified state on each isolated example and the highest floor on overlaps. |
| A4 | In six AI-declined sessions, two per input type, observe zero content transmissions, retained copies or destination requests. With consent, verify only minimized data reaches the provider and no submitted target is contacted. |
| A5 | At least four of five consenting participants independently identify a safe step and an action to avoid within 30 seconds on a synthetic result. Record only anonymous outcomes. |
| A6 | Empty, unreadable, unsupported and oversized inputs give precautions and recovery without a state. Partial readable content cannot receive Low apparent risk. Correcting text recomputes evidence. |
| A7 | Repeat identical inputs with the same rules version and compare Core results for equality. Verify keyboard navigation, readable text labels without color, inert links, clearing and rejection of stale responses. |

## 14. Definition of done

**Define stage.** The three states, evidence requirements, fallback behavior, scope and measurable release gates are documented and cross-checked against Understand. Remaining implementation decisions are recorded below. This milestone requires no working product.

**MVP release.** Demonstrate A1–A7 with recorded outcomes, resolve safety and privacy failures, verify the AI-off journey from a clean setup, review the release for secrets and personal data, and link the reproducible demo, revision and checks in the Evidence Pack. Leave unmet gates open.

### Open decisions before implementation or release

- Before building input handling, choose local OCR tooling, file and text limits, and criteria for unreliable extraction.
- Before implementing Core, define the initial English cue vocabulary, URL parsing and shortener rules, and reviewed fixtures for negation and ambiguity.
- Before enabling AI, select provider and model, verify retention terms, set timeout and cost limits, and specify how grounding and redaction will be checked.
- Before release, arrange the consent-based comprehension check and select the deployment or runnable release route.

[Session D02](codex-sessions.md#d02) · [Model record D02](model-usage-log.md#d02)

## L07 · Optional comparison contract

After a valid Core result, an eligible user may request a single additional local pattern. Require a phrase in the input, a possible implication, a plausible alternative and an independent question. A non-match must never be reassurance. No new risk state, finding in the authoritative report, outbound field or shared field is allowed. The existing cloud explanation remains a separate, explicitly authorized choice. Verify these constraints through [A2, A4 and A7](05-test.md#l07). A5 remains open.
