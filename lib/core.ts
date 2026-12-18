import type { choices } from "./options.ts";
type Category = keyof typeof choices;
export function analyze(
  raw: string,
  inputType: "url" | "message" | "screenshot",
) {
  const s = raw.trim();
  if (!s || s.length > 10000) throw Error("Check input length.");
  if (inputType === "url") {
    try {
      const u = new URL(/^https?:\/\//i.test(s) ? s : "https://" + s);
      if (
        !u.hostname.includes(".") ||
        !/^https?:$/.test(u.protocol) ||
        !/\.[a-z]{2,}$/i.test(u.hostname)
      )
        throw Error();
    } catch {
      throw Error("Address unclear. Correct it without opening it.");
    }
  }
  const evidence: {
    category: Category;
    excerpt: string;
    explanation: string;
  }[] = [];
  const actions = new Set<string>();
  let high = false;
  function add(category: Category, excerpt: string, explanation: string) {
    if (!evidence.some((e) => e.category === category))
      evidence.push({ category, excerpt, explanation });
  }
  for (const part of s.split(
    /\n+|[.!?]\s+(?=(?:meanwhile|separately|unrelated|the meeting|team lunch)\b)/i,
  )) {
    const hit = (c: Category, re: RegExp, why: string) => {
      const m = part.match(re);
      if (m) add(c, m[0], why);
      return !!m;
    };
    const rush = hit(
      "pressure",
      /\b(urgent(?:ly)?|immediately|now|today|asap|within \d+ (?:hours?|minutes?)|in (?:ten|five|\d+) minutes?|suspended|frozen|emergency|stranded)\b/i,
      "Time pressure or danger can rush a decision.",
    );
    const secret = hit(
      "pressure",
      /keep (?:this|it) (?:between us|secret|private)|don.t tell|do not tell/i,
      "Secrecy discourages an independent check.",
    );
    const money = hit(
      "money",
      /\b(pay|payment|transfer|wire|send (?:money|cash|funds)|send\s*\$\d+|gift cards?|crypto|fee|invoice)\b/i,
      "Money or payment is mentioned.",
    );
    const access = hit(
      "access",
      /\b(password|passcode|otp|(?:authentication |verification |login |security )?code|credentials?|sign in|log in|verify your account|approve login)\b/i,
      "Account access may be involved.",
    );
    const link = hit(
      "destination",
      /https?:\/\/|www\.|bit\.ly|tinyurl\.com|\.[a-z]{2,}(?=\/|\s|$)|click (?:here|this)|follow (?:the|this) link/i,
      "The destination has not been verified.",
    );
    hit(
      "authority",
      /security team|police|government|bank support|ceo/i,
      "A claimed role cannot verify the sender.",
    );
    if (
      hit(
        "privacy",
        /passport|social security|card number|personal details/i,
        "Personal information may be involved.",
      )
    )
      actions.add("Provide personal details");
    const warning =
      /^(never|don.t|do not) (pay|transfer|reply|share|give|send|sign in)\b[^.!?]*[.!?]?$/i.test(
        part.trim(),
      );
    const pay = money && /\b(pay|transfer|wire|send|buy)\b/i.test(part);
    const disclose =
      access &&
      /\b(reply|share|send|tell|give|forward)\b.{0,45}\b(password|passcode|otp|credentials?|code)\b/i.test(
        part,
      );
    if (!warning) {
      if (pay) actions.add("Make a payment");
      if (disclose) actions.add("Disclose a secret");
      else if (access && /sign in|verify|approve|log in/i.test(part))
        actions.add("Confirm account access");
      if (link && /click|follow|visit/i.test(part))
        actions.add("Follow a link");
      if (
        disclose ||
        (rush &&
          (pay ||
            (access &&
              /sign in|verify|approve|enter|log in|provide/i.test(part)))) ||
        (link &&
          /verify.{0,25}account|account verification/i.test(part) &&
          /bit\.ly|tinyurl\.com|[\w-]+\.[a-z]+\.[\w-]+\.[a-z]+|https?:\/\/\S+@/i.test(
            part,
          ))
      )
        high = true;
    }
    if (secret && /emergency|stranded|hospital|accident/i.test(part))
      high = true;
  }
  const routine =
    !evidence.length &&
    inputType === "message" &&
    /^(team lunch moved to noon|meeting reminder|see you at lunch|meeting at \d{1,2}(?:am|pm))[.!]?$/i.test(
      s,
    );
  if (!evidence.length)
    add(
      "context",
      routine ? s : s.match(/\p{L}/u)?.[0] || Array.from(s)[0],
      routine
        ? "Routine scheduling language."
        : "Too little reliable context to infer intent.",
    );
  const state: "High risk" | "Needs verification" | "Low apparent risk" = high
    ? "High risk"
    : routine
      ? "Low apparent risk"
      : "Needs verification";
  return {
    version: 1 as const,
    inputType,
    state,
    source: "core" as const,
    requestedAction: [...actions].join(" · ") || (routine ? "none" : "unknown"),
    evidence,
    limitations: [
      "Sender identity and claims cannot be verified. English rules may miss context.",
      ...(inputType === "screenshot"
        ? ["Extracted text may be incomplete or incorrect."]
        : []),
      ...(inputType === "url" ||
      evidence.some((e) => e.category === "destination")
        ? ["No destination was opened or checked."]
        : []),
    ],
    nextStep: routine
      ? "Compare with your existing calendar if unexpected."
      : "Pause. Confirm independently through a trusted app or a previously saved contact.",
    avoid: [
      "Do not reply, open supplied links, call supplied numbers, pay or share passwords or codes.",
    ],
  };
}
export type Report = ReturnType<typeof analyze>;
