import { describesRequest } from "./conditional.ts";
// Only reviewed copy may appear in the result. A model can score rows, never write prose.
export const patterns = [
  {
    id: "newContact",
    name: "A request to change contact details",
    cue: /\b(?:new|replacement|temporary|different|this|other) (?:mobile |phone |cell )?(?:number|phone|sim)\b|\b(?:broke|lost|dropped|damaged) (?:my |the )?(?:phone|mobile|handset)\b/i,
    meaning:
      "If you switch to the new number, you may be talking to someone else.",
    alternative: "A friend or relative may have replaced a phone.",
    question:
      "Can the person confirm the change through a contact you saved earlier?",
    examples: [
      "Save this number as my contact from now on.",
      "Hi mum, my cellphone is broken, this is my new number.",
      "Dad I lost my mobile, please use this number from now on.",
      "My old SIM stopped working. Replace my contact with this number.",
      "I am your daughter using a different phone. Save this as my new contact.",
    ],
  },
  {
    id: "bankChange",
    name: "A change in where money goes",
    cue: /\b(?:(?:new|different|updated|revised|changed|replacement|our) (?:bank|account|payment|banking|remittance)(?: details| account)?|switched banks|bank details|payment instructions|direct deposit)\b/i,
    meaning:
      "A change in payment details can redirect a genuine invoice to someone else.",
    alternative: "Businesses sometimes change banks for ordinary reasons.",
    question:
      "Does a contact you already know at the business confirm the new details?",
    examples: [
      "Our banking information has changed, remit future invoices to our replacement account.",
      "Please direct this month's payment to a different bank account.",
      "Use the updated account details for the outstanding bill.",
      "We have moved to a different bank. Replace our payment instructions.",
    ],
  },
  {
    id: "upfront",
    name: "A fee before a promised benefit",
    cue: /\b(?:(?:small|processing|registration|equipment|training|refundable|release|handling|upfront|administrative|application) )?(?:deposit|charge|fee|payment|cost|pay|paid|purchase|buy)\b/i,
    meaning:
      "An advance charge can shift the risk to you before you receive anything.",
    alternative:
      "Some services have published costs. A fee alone cannot establish whether an offer is genuine.",
    question:
      "Can you verify both the offer and the fee through an independent source?",
    examples: [
      "The employer requires a security deposit for your kit before work begins.",
      "Your employment starts after we collect the deposit on the tools.",
      "To start this job you must first pay for your work equipment.",
      "For this job you will need to leave a deposit on your work clothes.",
      "We can release your winnings once you cover the processing fee.",
      "A refundable deposit is required to secure the job offer.",
      "First pay an administrative charge to claim your reward.",
      "To begin your first shift we need an upfront payment for supplies.",
    ],
  },
  {
    id: "isolation",
    name: "Pressure to keep quiet",
    cue: /\b(?:between us|between (?:the )?(?:two of us|ourselves)|secret|private|confidential|mention|tell|say anything|quiet|anyone else|nobody|discuss|keep this)\b/i,
    meaning:
      "Keeping a request private can remove the chance to get a second opinion.",
    alternative:
      "A request for discretion can also have an innocent explanation.",
    question:
      "Would the request still make sense after checking with someone you trust?",
    examples: [
      "Keep this between the two of us for the time being.",
      "Don't tell anybody at home what happened.",
      "Please keep this just between you and me.",
      "Do not let your family find out about this.",
      "Promise not to tell anyone, especially your parents.",
      "It is important that nobody else hears about our conversation.",
    ],
  },
  {
    id: "offPlatform",
    name: "Moving a deal outside the platform",
    cue: /\b(?:outside|off (?:the )?(?:site|app)|privately|directly|whatsapp|telegram|personal email|private chat|elsewhere|away from|another app)\b/i,
    meaning:
      "Moving a transaction elsewhere can make records and dispute options harder to use.",
    alternative: "People sometimes prefer a different app for convenience.",
    question:
      "Would the original platform still protect this transaction if the conversation moved?",
    examples: [
      "Please move our purchase to WhatsApp and leave the shopping site.",
      "Can we discuss this sale over private email instead of the marketplace?",
      "Take the purchase off the platform and message me directly.",
      "Let us arrange the deal on Telegram rather than through the app.",
      "I want to complete this sale outside the website by private chat.",
    ],
  },
  {
    id: "urgency",
    name: "A deadline linked to payment",
    cue: /\b(?:within \d{1,3} (?:minutes?|seconds?|hours?)|immediately|right now|expires?|last chance|today|urgent|before|deadline|now|minutes?|seconds?)\b/i,
    meaning:
      "A short deadline can leave less time to check the reason for a charge.",
    alternative:
      "Some legitimate bills have deadlines too. Timing cannot verify who sent the request.",
    question:
      "Can you confirm the charge in your usual account without using the message?",
    examples: [
      "Pay the outstanding fee immediately or your parcel will be returned.",
      "Transfer the money right now, the deadline is in a few minutes.",
      "Your payment is overdue, settle this invoice now to avoid suspension.",
      "There is very little time left to pay this charge today.",
    ],
  },
  {
    id: "credential",
    name: "A request for a sign-in secret",
    cue: /\b(?:(?:one[- ]time|security|login|verification|authentication) )?(?:passcode|code|password|otp|pin)\b/i,
    meaning:
      "A password or a code meant for one sign-in could give someone else access.",
    alternative:
      "A genuine login can generate a code. Receiving one does not establish who is asking for it.",
    question: "Did you start a sign-in yourself in the app you normally use?",
    examples: [
      "Send us the passcode you received by text.",
      "Read the verification code back to me.",
      "Please give me your password and login details.",
      "I need the one time PIN that was sent to your mobile.",
    ],
  },
] as const;

// Competing benign meanings. They can veto a suggestion, never produce reassurance.
const controls = [
  "The existing payee stays on file as usual.",
  "Keep the number for the lost and found office.",
  "The store credited the returned goods to your account.",
  "Tell a trusted adult if asked to keep secrets.",
  "Report requests for authentication codes.",
  "I have a new phone with a better camera.",
  "What is your phone number?",
  "My phone was left at home.",
  "The bank opens at nine.",
  "The bill was already paid.",
  "Thank you for your payment.",
  "Your transfer is complete.",
  "Your package will be delivered today.",
  "The meeting is in ten minutes.",
  "Your security code is private and must not be shared.",
  "Please send the software source code.",
  "Your prize is ready for collection.",
  "There is no charge for the equipment.",
  "The job offer includes free equipment.",
  "Let's talk about the surprise birthday party.",
  "Your order is ready for pickup.",
  "Call me later.",
  "Please keep your personal information private.",
  "The fee is listed on the receipt.",
];
export const references = [
  ...patterns.flatMap((pattern) =>
    pattern.examples.map((text) => ({ id: pattern.id, text })),
  ),
  ...controls.map((text) => ({ id: "control", text })),
];
export type Segment = { index: number; text: string };
export type PatternMatch = {
  id: string;
  index: number;
  excerpt: string;
  name: string;
  meaning: string;
  alternative: string;
  question: string;
};

export function passages(input: string) {
  // Reduce private details before local inference. Never send these to the server or include them in shares.
  const mask = (input: string) =>
    input
      .replace(/\S+/g, (token) =>
        /(?:https?:|www\.|@|\.[a-z]{2,}(?:\b|\/))/i.test(token)
          ? " [link] "
          : token,
      )
      .replace(/\b\w{22,}\b|(?:\d[ .-]?){4,}/g, " [detail] ")
      .trim();
  const chunks = input
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean)
    .map(mask);
  return {
    partial: chunks.length > 5 || chunks.some((s) => s.length > 240),
    rows: chunks
      .slice(0, 5)
      .map((s, index) => ({ index, text: s.slice(0, 240) }))
      .filter((r) => r.text.split(/\s+/).length >= 3),
  };
}

// Require context for claims that would otherwise imply an unsupported action.
function contextSupports(id: string, text: string) {
  if (describesRequest(text)) return false;
  if (
    id === "bankChange" &&
    /\b(?:same as|stay(?:s|ed)? the same|remain(?:s|ed)? the same|identical)\b/i.test(
      text,
    )
  )
    return false;
  if (
    (id === "upfront" || id === "urgency") &&
    /\b(?:refunded|(?:was|has been|is|already) (?:paid|settled)|balance is zero)\b/i.test(
      text,
    )
  )
    return false;
  // Similarity can remain high after a negation. Prefer silence except for secrecy requests.
  if (
    id !== "isolation" &&
    /\b(?:not|no|without|unchanged|\w+n['’]t)\b/i.test(
      id === "newContact"
        ? text.replace(
            /\b(?:can['’]t|cannot|can no longer) use (?:my |the )?(?:old|previous) (?:mobile|phone|number)\b/gi,
            "",
          )
        : text,
    )
  )
    return false;
  if (
    id === "credential" &&
    /\b(?:(?:meeting|event|conference|classroom) code|(?:map|location) pin|(?:i|we)(?: will|['’]ll) send)\b/i.test(
      text,
    )
  )
    return false;
  if (
    id === "urgency" &&
    /\b(?:pay attention|pay respects|no need to|paid in full)\b/i.test(text)
  )
    return false;
  if (
    id === "isolation" &&
    /\b(?:(?:do not|don['’]t) keep|tell (?:anyone|nobody|no one) (?:your|the) (?:pin|password|code|passcode|otp|security code))\b/i.test(
      text,
    )
  )
    return false;
  switch (id) {
    case "credential":
      return (
        /\b(?:reply|read|send|tell|give|enter|pass|need|forward|provide|share|confirm|type|submit)\b/i.test(
          text,
        ) &&
        !/\b(?:source|promo|discount|postal|coupon|dress|zip|area|programming)\b/i.test(
          text,
        )
      );
    case "urgency":
      return /\b(?:pay|transfer|payment|fee|money|invoice|charge|bill|send funds)\b/i.test(
        text,
      );
    case "upfront":
      return /\b(?:job|offer|position|training|work|equipment|supplies|prize|release|reward|claim|winnings|start|shift|hiring)\b/i.test(
        text,
      );
    case "bankChange":
      return /\b(?:switch(?:ed)?|new|updat\w*|different|revised|chang\w*|replacement|replace|moved|instead)\b/i.test(
        text,
      );
    case "offPlatform":
      return /\b(?:sale|order|deal|transaction|buy|pay|sell|selling|purchase|marketplace|payment|listing)\b/i.test(
        text,
      );
    case "isolation":
      return !/\b(?:surprise|birthday|party)\b/i.test(text);
    case "newContact":
      if (
        /\b(?:this|the|new) (?:phone )?number for (?:the|a|your|our|my)\b/i.test(
          text,
        )
      )
        return false;
      return /\b(?:lost|broke\w*|dropped|save|please use|use this (?:mobile|phone)|replace|instead|contact|reach|text|message|my (?:new|replacement) (?:number|phone|mobile|sim))\b/i.test(
        text,
      );
    default:
      return false;
  }
}
export function selectPattern(
  rows: Segment[],
  scores: unknown,
): PatternMatch | null {
  if (
    !rows.length ||
    rows.length > 5 ||
    !Array.isArray(scores) ||
    scores.length !== rows.length
  )
    throw Error("Unexpected rows");
  let best: PatternMatch | null = null;
  let strongest = 0;
  for (let i = 0; i < rows.length; i++) {
    const row: unknown = scores[i];
    if (!Array.isArray(row) || row.length !== references.length)
      throw Error("Invalid columns");
    const groups = new Map<string, number>();
    for (const [j, ref] of references.entries()) {
      const score: unknown = row[j];
      if (
        typeof score !== "number" ||
        !Number.isFinite(score) ||
        Math.abs(score) > 1.00001
      )
        throw Error("Invalid score");
      groups.set(ref.id, Math.max(score, groups.get(ref.id) ?? -1));
    }
    const [[id, value], [, second]] = [...groups].sort((a, b) => b[1] - a[1]);
    const pattern = patterns.find((p) => p.id === id);
    const { text, index } = rows[i];
    if (
      !pattern ||
      value < 0.55 ||
      value - second < 0.055 ||
      value <= strongest
    )
      continue;
    if (
      /\b(?:never|avoid|not required|not needed|shouldn[’']t|should not|must not|do not (?:share|pay|send|give|enter)|don['’]t (?:share|pay|send|give|enter)|no need|example|beware|scam warning|report a scam|no charge|free of charge|already paid|do not have to)\b/i.test(
        text,
      )
    )
      continue;
    if (!contextSupports(id, text)) continue;
    const excerpt = text.match(pattern.cue)?.[0];
    if (!excerpt) continue;
    strongest = value;
    best = {
      id,
      index,
      excerpt,
      name: pattern.name,
      meaning: pattern.meaning,
      alternative: pattern.alternative,
      question: pattern.question,
    };
  }
  return best;
}
