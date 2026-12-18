# 01 Understand

## U01 — The decision before responding

**Evidence basis.** The [project overview](../README.md) and [operating instructions](../AGENTS.md) establish intent and safety constraints. The initial repository at 51f2e06 contains no user studies, benchmarks or external research. The [FTC guide to avoiding scams](https://consumer.ftc.gov/articles/how-avoid-scam) is an external reference checked for this entry. It documents impersonation, threats, time pressure and payment demands, and recommends independent contact. It does not validate Pause. Audience needs, emotional effects and comparisons below are hypotheses to verify.

## 1. User problem

For a person facing an unexpected request on their phone,<br>
who needs to decide whether a digital message should be trusted,<br>
Pause provides an explanation of the request, its warning signs and a safe next action,<br>
unlike a spam label or an open-ended chatbot conversation,<br>
because Pause Core can ground guidance in the submitted text even when AI is unavailable.

The immediate decision is whether to act through the message. A person can choose to verify independently even when the sender's identity remains unknown.

## 2. Who experiences it

The primary audience is someone deciding whether to respond to a text, email or chat request involving money, access or personal information. A secondary audience is a trusted helper reviewing a forwarded screenshot. The helper may lack the original thread and permission to share its contents externally. These are proposed use cases, not observed participant groups.

## 3. Why evaluation is difficult

Consider a synthetic example.

> Alex, your account will be frozen in 10 minutes. Reply with your login code. Keep this between us.

The request for a code is visible. The account status, sender and reason for the deadline remain unverified. A cropped image may omit earlier context. A bare link may reveal no requested action at all. Pause must distinguish what it can quote from what it can only infer.

## 4. Manipulation signals

The first three patterns align with the FTC guidance above. The possible effects below are design hypotheses, particularly for secrecy and personalization. No single cue establishes intent.

| Signal | Observable cue | Why it may matter |
| --- | --- | --- |
| Urgency | “10 minutes” | A deadline can make verification feel too slow. |
| Authority | A claimed bank security role | A title can invite deference without establishing identity. |
| Fear | “account will be frozen” | Avoiding a loss may feel more important than checking the request. |
| Secrecy | “Keep this between us” | Discouraging a second opinion may isolate the recipient. |
| Personalization | “Alex” | A familiar detail may feel like proof of identity even though its source is unknown. |

## 5. Gaps in current alternatives

A spam filter can reduce exposure. Once a message reaches someone, a label alone leaves them to identify what to avoid and how to check the claim. A generic chatbot may explain the request, but an open prompt alone gives no guarantee of evidence, explicit uncertainty or usable guidance during an outage. These are gaps in the specific workflows described. Compare the same synthetic cases across tools before claiming any performance advantage.

## 6. Emotional context

A recipient may feel rushed, embarrassed to ask for help or worried about ignoring a genuine warning. Lead with one calm action, avoid blame and put supporting details within reach. Verify this assumption by asking people to explain their next step after reading a synthetic example and to identify wording that increases anxiety.

## 7. Consequences of a bad decision

Acting on a deceptive request could expose credentials, grant access or cause financial loss. Dismissing a genuine alert could delay action on an account problem. For the example, advise against replying, sharing the code or using supplied links or numbers. Check the account through a previously trusted app or independently known official channel. This preserves a path to address a real alert.

## 8. Why fallback matters

A user may still face the same deadline when a provider fails. Run deterministic Pause Core locally on readable input before optional AI enrichment. Preserve its warnings and show which analysis was available. Reject unsafe, incomplete, ungrounded or malformed AI responses. If an image cannot be read, provide general precautions and request manual text entry without assigning a risk label. Core cannot recover missing context or authenticate the sender.

## 9. Contest problem statement

Project framing derived from the supplied brief, not an official contest quotation. Build a solo, open-source assistant that explains a suspicious request and preserves actionable guidance through AI failure. Demonstrate the same synthetic case with and without AI. Make the comparison reproducible through a public repository, a runnable release or live URL, and honest evidence across eight stages.

## 10. Smallest useful product

One screen accepts pasted text, a screenshot or a URL as inert text. Extract readable text locally where feasible. Show the requested action or unknown, evidence linked to each signal, limitations, a safe next step and actions to avoid. Offer optional AI explanation only with consent. A useful first slice is the complete text-to-guidance path with AI disabled. Screenshot and URL handling remain MVP requirements.

### Five user stories

1. As a recipient under pressure, I want the requested action stated plainly so I can decide what to pause.
2. As a helper reviewing a screenshot, I want to check the extracted wording so I can spot a misread instruction.
3. As someone sent a link, I want to inspect visible URL details without opening it so I can avoid engaging with the destination.
4. As someone worried about a real alert, I want an independent verification route so I can check it without replying.
5. As someone who declines AI processing, I want local guidance so I can keep my message private.

## 11. Five non-goals

1. Prove authenticity, fraud or sender identity.
2. Visit destinations, follow redirects or scan remote sites for malware.
3. Monitor inboxes or automatically block messages.
4. Contact senders, make payments or recover funds on a user's behalf.
5. Maintain accounts, message histories or a shared database of private submissions.

## 12. Five measurable MVP success criteria

Proposed acceptance targets only. No tests or user sessions are represented as completed. Define expected answers before running checks. Synthetic coverage cannot establish real-world detection accuracy.

1. **Complete guidance.** Across 15 analyzable synthetic cases (five per input type), all 15 results include the six elements in section 10. Each finding maps to visible input. Missing intent is marked unknown.
2. **Fallback reliability.** Replay one code request under eight conditions (AI disabled, missing key, timeout, outage, rate limit, malformed response, incomplete response and unsafe response). All eight preserve the local evidence, warning and next step without displaying rejected content.
3. **Calibrated language.** Review 12 cases (four routine, four ambiguous and four concerning). Require zero definitive authenticity or fraud claims, zero unsafe instructions and zero invented signals.
4. **Privacy.** In six AI-declined sessions (two per input type), inspect network traffic, persistent storage and logs. Require zero content transmissions, zero persistent input copies and zero requests to submitted destinations.
5. **Comprehension.** In a planned formative check, at least four of five consenting participants should independently identify both a safe next action and an action to avoid within 30 seconds of seeing a synthetic result. Record only anonymous outcomes. Do not generalize from this small check.

## 13. Ethical risks and five likely failure modes

| Failure mode | Potential harm | Mitigation and proposed check |
| --- | --- | --- |
| Missed signal becomes reassurance | A user acts on a subtle request | State limits even at low apparent risk. Review ambiguous cases under criterion 3. |
| Routine deadline triggers alarm | A genuine alert is ignored or a sender unfairly accused | Separate evidence from inference. Pair routine and concerning examples under criterion 3. |
| OCR drops a negation or code request | Guidance reverses the meaning | Show extracted text for correction. Add cropped and unreadable image checks before release. |
| Provider fails or follows instructions embedded in input | Guidance vanishes or becomes unsafe | Preserve Core, validate output and exercise criterion 2 with embedded instructions. |
| A forwarded image exposes third-party details | Someone else's private information leaves the device | Encourage redaction, make local use available and inspect data flows under criterion 4. |

Language differences and accessibility barriers may also affect comprehension. Include varied reading needs in future evaluation and disclose untested language coverage. The next decision is which signals Core can reliably explain from the input alone.

## Traceability

[Session U01](codex-sessions.md#u01) · [Model record U01](model-usage-log.md#u01)
