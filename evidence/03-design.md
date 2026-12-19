# 03 Design (provisional)

## D03 — From a private input to an evidence-led report

Design specification for the [target user](01-understand.md) and [D02 safety contract](02-define.md). These are proposed implementation decisions. No application, deployment, usability study or runtime test is claimed.

## 1. System architecture

User input → normalization and extraction → Pause Core checks → AI analysis when available → output validation → safety policy review → final report

The browser produces a complete local report first. It passes that report through local validation and policy review before display. Optional enrichment follows the full path above with the reviewed local report still visible. When AI is skipped or rejected, the local report is final.

| Boundary | Responsibilities | Data allowed across the boundary |
| --- | --- | --- |
| Browser interface | Input, preview, consent, report, sharing and reset | In-memory view state scoped to one analysis |
| Local extraction worker | Decode one image, run local OCR and return editable text | Image stays on device. Return text and quality flags to the interface. |
| Pause Core | Pure TypeScript rules, evidence spans, risk floors and approved guidance | Reviewed text and flags in, versioned D02 report out. No network or AI dependencies. |
| Shared contracts | Closed schemas, rule identifiers and policy checks | Versioned constants and validators. Keep internal rule metadata outside the public report. |
| Same-origin server endpoint | Bound and validate requests, enforce quotas, call provider and screen output | Only consented, minimized evidence. No original file or full conversation. |
| AI provider | Suggest clearer explanations for existing evidence | No tools, browsing, actions, persistent conversation or control of risk state |

Use a single TypeScript web project with a Next.js client interface and server route. Keeping Core in the browser avoids a server dependency for basic analysis. A server-only provider adapter isolates credentials. A loaded client can continue text analysis through provider failure. First-load offline availability is outside this design.

## 2. Frontend information architecture

Use one route and one reading column. The report replaces the form in place. No message, report identifier or result appears in the URL.

| Surface | Content and interaction |
| --- | --- |
| Input screen | Mark and wordmark, “What is this message asking you to do?”, labeled text or link field, screenshot picker, redaction reminder and “Check message”. Explain local processing before submission. |
| Analysis state | Show the actual step, such as “Reading screenshot” or “Checking the wording”. Offer cancel. After OCR, let the user correct or redact text before continuing. Never show invented percentages. |
| Result summary | State in words, requested action or explicit uncertainty, and a source label such as “Pause Core”. Distinguish missing intent from a message that asks for nothing. |
| Safe next action | One prominent independent step immediately below the state. Follow with “What to avoid” and specific prohibitions. No outbound links or call buttons. |
| Evidence annotations | Number short, inert excerpts in reading order. Pair each with a plain-language explanation and matching number in the reviewed text. Selecting an annotation moves focus to the matching span. Always offer the paired list without interaction. |
| Limitations | State what cannot be checked, including identity, unseen destinations or missing image context. Keep this visible. Explain any fallback separately from risk. |
| Optional explanation | “Explain with AI” opens a minimized payload preview and provider disclosure. Offer “Continue locally” with equal prominence. Consent applies once. |
| Share result | Preview a local summary, then explicitly confirm sharing or copy. Never publish a report URL. See section 8. |
| Check another message | Clear the current analysis, cancel pending work and focus a fresh input. Keep this available during enrichment. |

**Synthetic reading order**

> **High risk**<br>
> The message asks you to send money quickly.<br>
> **Next step** — Check with the person using a previously saved contact.<br>
> **Avoid** — Do not pay or reply through this message.<br>
> **1. “Transfer the fee”** — This asks for money.<br>
> **2. “in ten minutes”** — The deadline leaves little time to check.<br>
> **Limitations** — Pause cannot verify the sender or whether a fee is owed.<br>
> **Source** — Pause Core

## 3. Backend request flow

1. Local analysis makes no analysis request. On explicit consent, create a fresh in-memory request handle and send a same-origin POST to /api/explain. Use a JSON body and no query data.
2. Accept only the expected origin, method, content type and schema version. Enforce a streaming body cap before parsing. Validate a closed list of indexed evidence items containing category and minimized excerpt, plus the version. Reject empty lists, extra keys, invalid indices and sensitive content. Never trust client assertions about risk.
3. Check an expiring, content-free usage counter and a provider spending ceiling before dispatch. If the limiter is unavailable, skip paid processing. No quota applies to local checks.
4. Call a fixed provider endpoint with a server-held secret. Enforce a deadline and response size cap. Never accept a destination from input. No automatic retries.
5. Return only approved explanations or a bounded error code. Disable caching on success and failure. Map invalid requests to 400, excess size to 413, limits to 429, invalid provider output to 502, unavailability to 503 and timeout to 504. Never echo payloads or upstream errors.
6. The client checks that the request still belongs to the active input, validates again and assembles a candidate without mutating Core. Only a policy-approved candidate replaces the local view.

## 4. AI analysis flow

Send the smallest reviewed fragments needed to explain existing findings. Treat all excerpts as quoted, untrusted data. If removing sensitive details changes meaning or loses an evidence item, suppress AI for this analysis. Never send an image, full URL, access code or contact identifier.

The model selects a plain-language explanation from a small reviewed set for each category and cue. Supply only the applicable choices and require the exact selected text in D02's explanations envelope. This constrains the benefit to clearer phrasing. It also permits deterministic rejection of arbitrary advice. If no useful approved alternative exists, keep the Core explanation. Evaluate the benefit against local wording before expanding AI scope.

Use a proposed eight-second end-to-end client deadline with a shorter server budget, initially six seconds. The local report never waits for either timer. A user may request another attempt with fresh consent after a transient failure.

## 5. Pause Core fallback flow

1. Reject empty input and bound file size, decoded pixel count and text length before expensive work. Proposed initial limits are one 5 MiB PNG or JPEG, 12 megapixels and 10,000 text characters. Never silently truncate a message.
2. Keep the reviewed redacted text as the source of excerpts. Normalize spacing and case in a separate matching copy with a mapping back to original spans. Parse URL components locally without DNS, redirects or previews. Preserve negation, quotation boundaries and separate requests.
3. Evaluate [H1–H5 and V1–V3](02-define.md) on connected evidence. A high-risk trigger outranks uncertainty. Otherwise any unresolved cue requires Needs verification. Low apparent risk requires affirmative routine context and sufficient readable input. Missing evidence cannot justify reassurance.
4. Assemble and validate a complete local snapshot. Retain that immutable snapshot until reset or replacement. With no consent, key, connectivity, quota or valid enrichment, show the snapshot unchanged. A service failure affects the source notice only.
5. If Core itself fails validation, show general precautions and recovery without a risk state. Never present a partial verdict or rely on AI to repair a broken Core result.

## 6. Structured output validation

| Gate | Required check | Failure behavior |
| --- | --- | --- |
| Core structure | D02 version 1 requires exactly version, inputType, state, source, requestedAction, evidence, limitations, nextStep and avoid. Enforce all nested types, enums and nonempty values. | Withhold invalid report and show precautions. |
| Provider structure | Parse a single bounded JSON object. Only explanations is allowed. Each entry contains only evidenceIndex and text. Require every zero-based index once, in range, with nonblank text. Reject duplicate keys, code fences and trailing data. | Discard the whole response. |
| Grounding | Each original excerpt must match the reviewed text. Match each proposed explanation exactly against the permitted choices for its indexed observation. Recheck locally against the original rule and span. | Retain Core on any mismatch. |
| Safety policy | Recompute risk floors from local findings. Prevent changed intent, reduced warnings, new claims, unsupported certainty, secrets, contact instructions and unsafe advice. Render all strings as inert text. | Reject the entire candidate, even if structurally valid. |
| Final report | Compare with the snapshot. Only approved appended explanations and source changing from core to core_with_ai may differ. Revalidate version 1. | Keep the validated local report. |

Run the structure and policy checks on the local path even when enrichment is disabled. Provider schema enforcement alone cannot authorize display.

## 7. Error-handling behavior

| Condition | User-visible behavior | Recovery |
| --- | --- | --- |
| AI timeout | “AI took too long. Your Pause Core report is ready.” | Abort, ignore late responses and keep Core. |
| AI provider unavailable | “AI is unavailable. Showing Pause Core guidance.” | Keep Core. Also applies to missing configuration and network failures. |
| Malformed JSON | “The extra explanation could not be validated.” | Reject all model output and keep Core. |
| Unsafe advice | “The extra explanation did not pass safety checks.” | Suppress the text entirely and keep Core. |
| OCR failure | “We couldn't read this image. Avoid acting on the message until you can check it.” | Offer manual entry or another image. No state for unreadable input. Flag partial text and apply at least V3. |
| Malformed URL | “We couldn't interpret this address. Don't open it to check.” | For an unusable standalone address, offer correction without a label. For usable surrounding text, flag the unresolved link and apply at least V2. |
| Empty input | “Paste a message or choose a screenshot. Avoid acting on an unchecked request.” | Focus the field. No state, extraction or provider call. |
| Usage limit reached | “AI limit reached. Pause Core is still available.” | Preserve the report and allow new local checks. Show a retry time only when known. |

Cancellation is silent. Unsupported or oversized files get a specific inline explanation, precautions and manual entry. A failed share leaves the report intact. Never put technical diagnostics or rejected content in user-facing errors.

## 8. Privacy and deletion flow

- **Collect** — Hold only the current input in memory. Disable form autocomplete where supported. Exclude user data from browser storage, URLs, telemetry, analytics, traces, request logs and crash reports.
- **Extract** — Use self-hosted OCR assets in a worker. Release image references, revoke preview URLs and terminate the worker after review or cancellation. Keep only the reviewed text and required quality flags.
- **Disclose** — Show the exact outgoing fragments, provider identity, purpose and retention terms before opt-in. Review hosting and provider retention before enabling the route. If terms or minimization fail review, keep AI disabled.
- **Share result** — Generate a separate template locally from the state and reviewed generic safety guidance. Include uncertainty and a safe next step. Omit original text, identifiers, evidence excerpts, images, links and AI prose. Label it a summary. Preview it before invoking system sharing or explicitly copying. Warn that other apps and clipboard history may retain copies. Never auto-copy.
- **Clear** — On edit, replacement, reset or page exit, invalidate the request handle, abort work, clear consent and drop report, preview and input references. Preserve only the new text when editing. On restored pages start empty. Discard late callbacks. Clear server references after completion or cancellation. This cannot retract already transmitted data, erase third-party copies or guarantee immediate memory overwriting.

## 9. Testing strategy

Use synthetic fixtures only. These checks are planned against [D02 acceptance gates](02-define.md), with no passing results implied.

| Gate | Planned method and pass condition |
| --- | --- |
| A1 | Unit and browser checks on 15 inputs, five per type. Require complete reports, literal excerpts and correct annotation mapping after normalization. |
| A2 | Stub provider and timers for disabled AI, missing key, timeout, outage, quota, malformed, incomplete and unsafe responses. Compare against the Core snapshot. Add wrong indices, instruction injection and a valid enrichment control. |
| A3 | Review 12 calibration cases plus all eight rule rows, disconnected cues, negation, malformed links and conflicting triggers. No false certainty, invented signals or unsafe instructions. |
| A4 | Inspect traffic, storage and logs across six declined sessions and consented controls. Confirm no destination fetches. Check share previews, clipboard consent and restored pages for leaks. |
| A5 | Observe five consenting participants using synthetic results. At least four independently identify both a safe step and an action to avoid within 30 seconds. Keep anonymous outcomes only. |
| A6 | Exercise all eight section 7 cases, image size limits, unsupported files, partial extraction and corrections. Check label suppression and recovery. |
| A7 | Repeat Core runs, race a late response against reset, cancel OCR, test offline after loading and inspect keyboard, screen reader, contrast and zoom behavior. |

## 10. Deployment architecture

Propose one Next.js deployment on Vercel with static client assets and a same-origin server function. Serve fonts, styles, OCR worker and language data from the application origin. Load OCR assets only when requested. If unavailable, keep text entry usable. No content database, upload bucket or public report service.

Use separate preview and production environments. Preview defaults to a stub provider with synthetic fixtures. Production enables AI only after secret injection, retention review, bounded request limits and shared quota enforcement. Store only short-lived pseudonymous counters in a managed limiter. Never rely on per-instance memory for a global spending cap. Restrict browser network destinations to the application origin. Disable payload logging and report caching across the hosting path.

Before release, run static checks, unit and integration suites, browser smoke tests and a clean production build. Verify the deployed Core path with AI disabled. Keep a server-side AI disable switch and a previous reviewed release for rollback. These are proposed controls, not deployed infrastructure.

## 11. Visual design system

Use the supplied **••• Ⅱ** mark with three equal Deep Ink dots centered vertically beside two taller rounded Pause Coral bars. Preserve the reference proportions. Use the Pause wordmark alongside it on the input screen.

| Token | Proposed value | Use |
| --- | --- | --- |
| Warm Light | #FFFCF6 | Page and reading surface |
| Deep Ink | #151B26 | Headings, text, dots and primary button text |
| Pause Coral | #FF593D | Mark, primary button fill and selected details |
| Muted Ink | #58606B | Secondary copy on Warm Light |
| High risk | #852820 on #FDEAE6 | State label and soft rose highlight |
| Needs verification | #704600 on #FFF1D4 | State label and soft amber highlight |
| Low apparent risk | #215D51 on #E3F4EE | State label and soft teal highlight |

Use a system sans-serif with 18 px body text, 1.55 line height and a 28–40 px summary heading. Keep prose near 65 characters wide. Use a 4 px spacing scale, 20 px mobile gutters and generous vertical gaps. Separate sections with whitespace and fine rules. Pair numbered annotations with short quotations and explanations. Reserve coral for branding and actions, separate from severity.

Prefer a quiet editorial page. Exclude dashboard tiles, decorative gradients, risk gauges, chatbot bubbles, shields, locks and robots. Show progress through text and subtle motion only.

## 12. Accessibility considerations

- Target WCAG 2.2 AA. Verify final rendered colors and interactions. Deep Ink on Warm Light is approximately 16.9 to 1 and Deep Ink on Pause Coral is 5.5 to 1 by palette calculation. Avoid white body text on coral.
- Use native controls, persistent labels and a logical heading order. Provide a file picker alongside drag and drop. Use visible Deep Ink focus outlines with an offset and aim for 44 px touch targets.
- Announce progress politely, associate input errors with their fields and focus the result heading on first completion. Background enrichment must preserve focus and reading position.
- Show state names and annotation numbers without relying on color. Provide a single accessible brand name and hide decorative mark shapes from assistive technology.
- Support keyboard-only sharing and cancellation, reduced motion, 200% text resizing and reflow at 320 CSS pixels. Wrap long addresses as inert text. Test with a screen reader and real keyboard.

## Architectural risks and decisions to validate

| Risk | Decision before release |
| --- | --- |
| OCR misses a negation or exhausts mobile memory | Benchmark local extraction and tune the proposed limits on representative phones. Require correction when uncertain. |
| Core misses context or overreacts to keywords | Review connected cues and ambiguous examples. Preserve uncertainty. AI cannot correct a missed classification under D02. |
| Constrained AI adds little beyond local templates | Compare comprehension with and without enrichment. Do not relax the safety checks merely to increase variation. |
| Redaction, host logs or sharing leak identifiers | Audit the full data path and the share allowlist. Disable enrichment if privacy conditions cannot be met. |
| Quota races or slow provider responses | Select a shared limiter, verify cost limits and measure deadline behavior under concurrency. |
| Late callbacks restore discarded content | Test cancellation and request identity across edits, reset and page restoration. |

[Session D03](codex-sessions.md#d03) · [Model record D03](model-usage-log.md#d03)

## R05 — Review adjustments

The owner approved MIT attribution to Pause contributors and publication of verified commits. Carry the local-first flow into a loopback release. Do not require an AI account to run the demo. Show separate excerpts for urgency and secrecy and explain requests for remote access and attachments. These decisions follow the updated brief and the FTC guidance on [phishing](https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams) and [tech support scams](https://consumer.ftc.gov/articles/how-spot-avoid-and-report-tech-support-scams). Keep evidence excerpts local and use category-only requests for the optional explanation.

## L07 · A second look on the device

The previous online feature could select sentence endings only for categories already detected by Core. A message with an unfamiliar number and a broken-phone story could receive only a context observation. Add a separate, opt-in English semantic comparison after the complete local report. Keep Core's policy, source, original evidence and actions unchanged. Do not put model text, URLs, credentials or input in the explanation channel.

Before implementing the retriever, record a [development set](../tests/pattern-cases.mjs) with 12 intended patterns and 12 abstentions. Check the local model against common benign lookalikes, explicit warnings and negated requests. Count misses and unsupported matches separately. Treat the examples as calibration aids, not an accuracy claim. The decision to ship requires real local inference in both browser targets, no external calls from the feature and an intact Core snapshot on failure.

### L07 boundaries

Run the complete deterministic report first. On eligible messages and corrected OCR, keep a bounded, partially masked set of passages in component state until reset or page exit. Exclude bare URLs, low apparent risk and text with no passage of three words. Consider at most the first five sentence fragments, up to 240 characters each. Masking reduces detail and does not anonymize text. Only a separate user action starts inference. Use same-origin files and validate their SHA-256 values before inference. No service receives the input.

Validate local tensors and scores in the browser. Invalid shape, nonfinite scores, missing files, worker errors and a 15-second deadline leave the report untouched. Stop the worker on completion, cancellation, timeout, reset or page exit. The existing cloud option has separate consent and server validation. Neither the worker input nor its suggestion becomes part of a cloud request or a share.

## P1 · Preserve the source of each observation

Pass messages and corrected OCR through [input preparation](../lib/review-input.ts) before [Pause Core](../lib/core.ts). Keep the original Core module independent and unchanged. Reject invisible-only input. Handle selected full-width characters, invisible separators and mixed Cyrillic/Latin spellings of named English cues. Use narrowly scoped equivalents for read-back requests and other requests already covered by Core policy. Exclude ordinary expressions such as “pay attention”. Preserve word boundaries and a source range for each matching character. Evaluate URLs separately without rewriting their destinations.

The [report validator](../lib/safety.ts) requires every mapped excerpt to occur literally in the original input. Strip invisible direction controls at presentation. If formatting had to be simplified, disclose the limitation and exclude low apparent risk. A warning that mentions a PIN can precede a request for a different credential. Preserve the first observation and include the other credential name without any supplied value. Input preparation is deterministic and needs neither the local model nor a network.

## P2

[Session](codex-sessions.md#p2) · [Model record](model-usage-log.md#p2)

Someone under pressure should be able to find a safe action before exploring any optional analysis. Place the risk and safest next step beside the evidence on wide screens. In a single column, keep them first in reading order. Use a word label alongside each color. Link each concern to a numbered category, a short quotation and its meaning. Where Core can only show a text sample, label it as a sample.

Keep the three sources distinct. Core provides the report. On-device comparison offers a possible interpretation, a plausible alternative and a question the reader can ask independently. With consent, a cloud selection appears as a labeled addition beside the corresponding finding. It has no place in the shared summary. Show the category list, possible wording and retention warning before consent. See [desktop](screenshots/report.png) and [phone](screenshots/local-ai-mobile.png).

## P3

[Session](codex-sessions.md#p3) · [Trial](05-test.md#p3)

The demo should make a claim that a reviewer can disprove. Replay one unchanged message, vary model availability and compare the visible report. Then take the loaded page offline and evaluate a different input to rule out simply redisplaying the last answer. Keep outage simulation inside Playwright. No switch in the product can force a result.

A conditional warning can contain the words of a risky demand. Preserve the deterministic risk floor and avoidance guidance. Explain the ambiguity when sign-in details are mentioned and suppress a misleading optional comparison on recognized conditional passages.
