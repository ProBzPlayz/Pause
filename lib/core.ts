import type { choices } from "./options.ts";
type Category = keyof typeof choices;
type Finding = { category: Category; excerpt: string; explanation: string };
type Kind = "url" | "message" | "screenshot";
type State = "High risk" | "Needs verification" | "Low apparent risk";

export function inputKind(s: string) {
  return (/^(?:https?:|www\.|[a-z]+:\/\/)/i.test(s) && !/\s/.test(s)) ||
    /^[^\s@/]+\.[a-z]{2,}(?:[/?#:]\S*)?$/i.test(s)
    ? "url"
    : "message";
}
function address(s: string) {
  if (/[\s\\]|^(?!https?:)[a-z]+:\/\//i.test(s)) throw Error("Address unclear");
  const u = new URL(/^https?:\/\//i.test(s) ? s : "https://" + s);
  if (
    !u.hostname.includes(".") ||
    u.hostname.split(".").some((p) => !p || p.length > 63 || /^-|-$/.test(p))
  )
    throw Error("Address unclear");
  return u;
}

// Keep offsets in the reviewed string, even when OCR adds line breaks or invisible separators.
function normalize(raw: string) {
  const positions: number[] = [];
  let text = "";
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (/[\u200b-\u200f\u2060\ufeff]/.test(ch)) continue;
    if (/\s/.test(ch) && text.endsWith(" ")) continue;
    positions.push(i);
    text += /\s/.test(ch) ? " " : ch === "’" ? "'" : ch;
  }
  positions.push(raw.length);
  return { text, positions };
}
const blocked =
  /\b(?:don't|do not|never|must not|avoid|won't|shouldn't|not to|example|scam alert|beware of)\b[^.!?;]{0,65}$/i;
export function analyze(raw: string, inputType: Kind) {
  const s = raw.trim();
  if (
    !s ||
    s.length > 10000 ||
    !s.replace(/[\s\u200b-\u200f\u2060\ufeff]/g, "")
  )
    throw Error("Check input length");
  const evidence: Finding[] = [];
  const actions = new Set<string>();
  let high = false;
  const add = (category: Category, excerpt: string, explanation: string) => {
    if (
      !evidence.some(
        (e) => e.category === category && e.explanation === explanation,
      )
    )
      evidence.push({ category, excerpt, explanation });
  };
  if (inputType === "url") {
    const u = address(s);
    const host = s
      .replace(/^https?:\/\//i, "")
      .split(/[/?#]/)[0]
      .split("@")
      .pop()!;
    add(
      "destination",
      host.includes(".") ? host.slice(host.lastIndexOf(".")) : host.slice(0, 1),
      "An address alone does not tell us who sent it or what the page contains.",
    );
    if (/^(?:bit\.ly|tinyurl\.com|t\.co|is\.gd)$/i.test(u.hostname))
      add(
        "destination",
        host,
        "This appears to be a shortened link. Its final destination is hidden.",
      );
    if (u.protocol === "http:" && /^http:/i.test(s))
      add(
        "destination",
        s.slice(0, 5),
        "The supplied address uses HTTP. It does not specify an encrypted connection.",
      );
    if (u.username || u.password)
      add(
        "destination",
        "@",
        "The host comes after the @ sign. Text before it may look like a different site.",
      );
  } else {
    for (const chunk of s.split(
      /\n\s*\n|[.!?]\s+(?=(?:meanwhile|separately|unrelated|the meeting|team lunch)\b)/i,
    )) {
      const { text, positions } = normalize(chunk);
      function cue(
        category: Category,
        re: RegExp,
        reason: string,
        request = false,
      ) {
        for (const m of text.matchAll(new RegExp(re.source, "gi"))) {
          if (
            request &&
            blocked.test(
              text
                .slice(Math.max(0, m.index - 95), m.index)
                .split(/\bbut\b/i)
                .pop()!,
            )
          )
            continue;
          const excerpt = chunk
            .slice(positions[m.index], positions[m.index + m[0].length])
            .trim();
          add(category, excerpt, reason);
          return true;
        }
        return false;
      }
      const urgent = cue(
        "pressure",
        /\b(?:urgent(?:ly)?|immediately|right away|now|today|asap|within (?:\d+|ten|five) (?:hours?|minutes?)|in (?:ten|five|\d+) minutes?|suspended|frozen|expires? soon|last chance)\b/,
        "A deadline or threat can shorten the time you have to check.",
      );
      const danger = cue(
        "pressure",
        /\b(?:emergency|stranded|hospital|accident|arrested)\b/,
        "An emergency claim can make it hard to pause.",
      );
      const secret = cue(
        "pressure",
        /keep (?:this|it) (?:between us|secret|private|confidential)|don't tell|do not tell|tell (?:no one|nobody)/,
        "A request for secrecy can cut you off from a second opinion.",
      );
      const pay = cue(
        "money",
        /\b(?:pay|wire|transfer|send(?= (?:money|cash|funds|[$£€\d]|crypto|(?:me )?(?:a )?gift cards?))|buy (?=(?:\w+ ){0,3}gift cards?)|make (?:a |the )?payment)\b/,
        "The wording suggests a transfer of money or something of value.",
        true,
      );
      if (pay) {
        actions.add("make a payment");
        cue(
          "money",
          /gift cards?|money|cash|funds|[$£€]/,
          "This references a form of payment.",
        );
      } else
        cue(
          "money",
          /\b(?:payment|invoice|fee|gift cards?|crypto|transfer|pay)\b/,
          "Money is mentioned, but the reason for the payment is unverified.",
        );
      const disclose = cue(
        "access",
        /\b(?:reply|share|send|tell|give|forward|provide|text|read out|submit)\b(?=[^.!?;]{0,46}?\b(?:password|passcode|otp|credentials?|(?:verification |one.time |login |security |authentication )?code)\b)/,
        "A request to pass on a secret could give someone access to your account.",
        true,
      );
      const credential = cue(
        "access",
        /\b(?:password|passcode|otp|credentials?|(?:verification |one.time |login |security |authentication )?code)\b/,
        "A password or sign-in code may be involved. Keep it private.",
      );
      const sign = cue(
        "access",
        /\b(?:sign[ -]?in(?! code)|log[ -]?in(?! code)|verify (?:your |the )?account|account verification|approve (?:the )?login|enter (?=.{0,25}(?:code|password|credentials)))\b/,
        "A sign-in or account check should be verified through an independent route.",
        true,
      );
      if (disclose) actions.add("share a password or code");
      else if (sign) actions.add("confirm account access");
      const suspect = cue(
        "destination",
        /\b(?:bit\.ly|tinyurl\.com|t\.co|is\.gd|(?:bank|paypal|apple|microsoft)\.(?:example|com)\.(?=[a-z0-9-]+\.)|https?:\/\/(?=[^\s/]+@))/,
        "This address may conceal the destination or put a familiar name before a different host.",
      );
      const link =
        suspect ||
        cue(
          "destination",
          /https?:\/\/|www\.|\.[a-z]{2,}(?=\/|\s|$)|click (?:here|this)|follow (?:the|this) link/,
          "A visible link does not establish who operates the destination.",
        );
      if (
        link &&
        /\b(?:click|follow|visit|open)\b/i.test(text) &&
        !blocked.test(text.split(/\b(?:click|follow|visit|open)\b/i)[0])
      )
        actions.add("follow a link");
      const remote = cue(
        "device",
        /\b(?:allow|grant|give|enable|install)\b(?=.{0,32}(?:remote (?:access|control|support)|anydesk|teamviewer))/,
        "Remote control can expose files, accounts and activity on your device.",
        true,
      );
      if (remote) {
        actions.add("give someone control of your device");
        cue(
          "device",
          /remote (?:access|control|support)|anydesk|teamviewer/,
          "This wording refers to remote access or a remote support tool.",
        );
      }
      const download = cue(
        "device",
        /\b(?:download|open|install)\b(?=.{0,32}\b(?:attachment|file|app|software|update)\b)/,
        "An unexpected file or app could affect your device.",
        true,
      );
      if (download) actions.add("open or download a file");
      cue(
        "authority",
        /\b(?:security team|police|government|bank support|ceo|tech support)\b/,
        "A claimed role cannot establish who sent the message.",
      );
      if (
        cue(
          "privacy",
          /\b(?:passport|social security|card number|personal details|bank details)\b/,
          "The message mentions private information.",
        ) &&
        /\b(?:send|provide|share|enter)\b/i.test(text) &&
        !/\b(?:never|do not|don't)\b/i.test(text)
      )
        actions.add("provide personal information");
      if (
        cue(
          "context",
          /\b(?:call (?:us|me|this)|call back|reply (?:yes|to confirm))\b/,
          "Replying through the message could connect you to the wrong person.",
          true,
        )
      )
        actions.add("get back to the sender");
      if (
        ((urgent || danger) && (pay || sign || download)) ||
        (secret && danger) ||
        (suspect && sign) ||
        (disclose && credential) ||
        remote
      )
        high = true;
    }
  }
  const routine =
    !evidence.length &&
    inputType === "message" &&
    /^(?:team lunch moved to noon|meeting reminder|see you at lunch|(?:team )?(?:meeting|lunch|coffee) (?:at|moved to) (?:noon|(?:1[0-2]|[1-9])(?::[0-5]\d)? ?[ap]m))[.!]?$/i.test(
      s,
    );
  if (!evidence.length) {
    const safe = s.match(
      /\b(?:hello|hi|thanks|please|this|you|message|account|question|reminder|today|tomorrow|meeting)\b/i,
    )?.[0];
    add(
      "context",
      routine ? s : safe || Array.from(s)[0],
      routine
        ? "This appears to be ordinary scheduling language."
        : "The text does not establish a clear request. Limited context is not evidence of safety.",
    );
  }
  const state: State = high
    ? "High risk"
    : routine
      ? "Low apparent risk"
      : "Needs verification";
  const nextStep = routine
    ? "If unexpected, compare this with your calendar or an existing conversation."
    : evidence.some((e) => e.category === "device")
      ? "Leave the file or device untouched. Check with support through an app or contact you already trust."
      : evidence.some((e) => e.category === "access")
        ? "Open your usual account app independently and check for alerts there."
        : "Pause. Confirm the request through a trusted app or a previously saved contact.";
  return {
    version: 1 as const,
    inputType,
    state,
    source: "core" as const,
    requestedAction: [...actions].join(", ") || (routine ? "none" : "unknown"),
    evidence,
    limitations: [
      "Pause cannot verify the sender or their claims. English wording rules can miss context.",
      ...(inputType === "screenshot"
        ? ["Image text may be incomplete or misread."]
        : []),
      ...(evidence.some((e) => e.category === "destination")
        ? ["No destination was opened or checked."]
        : []),
    ],
    nextStep,
    avoid: [
      "Don’t reply, use supplied links or numbers, send money, or share passwords or codes.",
      "Don’t download attachments or grant remote access.",
    ],
  };
}
export type Report = ReturnType<typeof analyze>;
