import { conditionalLimit, describesRequest } from "./conditional.ts";
// Prepare English text for the existing Core vocabulary. No network or model.
// Keep source ranges in UTF-16 units so original evidence can always be recovered.
import { assess, type Report } from "./core.ts";

const hidden = /[\p{Default_Ignorable_Code_Point}\p{Cc}]/u;
export function visible(text: string) {
  return text.replace(/[\p{Default_Ignorable_Code_Point}\p{Cc}]/gu, (c) =>
    /[\t-\r]/u.test(c) ? " " : "",
  );
}

// Restrict synonyms to the object of the request. Join a detached countdown
// only when it directly completes “pay … within <duration>”.
const words: [RegExp, string][] = [
  [
    /\b(?:i|we)(?: will|'ll) send(?= (?:you )?(?:your |a |the )?(?:one-time |verification |login |security )?(?:code|otp|passcode)\b)/gi,
    "",
  ],
  [/\b(?:bank )?card details\b/gi, "card number"],
  [
    /\blet (?:me|us)(?= control your (?:computer|device|laptop|phone|pc)\b)/gi,
    "enable",
  ],
  [
    /(?<=enable )control your (?:computer|device|laptop|phone|pc)\b/gi,
    "remote control",
  ],
  [
    /(?<=\bpay)\r?\n[ \t]*\r?\n(?=within \d{1,4} (?:seconds?|minutes?|hours?)\b)/gi,
    " ",
  ],
  [/\bpay(?= (?:attention|respects?)\b)/gi, ""],
  [
    /\b\d{1,3}(?= (?:photos?|pictures?|documents?|files?|images?|copies|pages?|screenshots?)\b)/gi,
    "",
  ],
  [
    /\b(?:location|map) pin\b|\b(?:meeting|conference|event|classroom) code\b/gi,
    "",
  ],
  [
    /\b(?:should not|mustn't|shouldn't|do not ever|no need to|don't need to|do not need to)\b/gi,
    "do not",
  ],
  [/\b(?:(?:do not|don't) (?:worry|delay|hesitate|wait)|never mind)\b/gi, ""],
  [
    /(?<=\btell (?:nobody|no one))[,—](?= (?:please )?(?:pay|settle|transfer|send|give|wire|share|provide|read)\b)/gi,
    ";",
  ],
  [/\btell (?:nobody|no one)\b/gi, "don't tell"],
  // A secrecy request ends at a comma before a new demand, not before “your PIN”.
  [
    /(?<=(?:don't|do not) tell (?:anyone|anybody|a soul))[,—](?= (?:please )?(?:pay|settle|transfer|send|give|wire|share|provide|read)\b)/gi,
    ";",
  ],
  [/(?<=, )just(?= (?:send|give|tell|share|read|transfer|pay)\b)/gi, "but"],
  [
    /\binstead(?=,? (?:please )?(?:give|send|tell|read|reply|share|pay|transfer|wire|provide|text|forward)\b)/gi,
    "but",
  ],
  [
    /\bsettle(?= (?:your |the |this |our |an? )?(?:outstanding |delivery |processing )?(?:fee|bill|balance|invoice|charge|payment)\b)/gi,
    "pay",
  ],
  [/\bkeep (?:it|this) to yourself\b/gi, "keep it secret"],
  [
    /\b(?:six|four|[46]) digits(?= (?:that )?(?:we|i) (?:just )?(?:texted|sent|emailed) you\b)/gi,
    "otp",
  ],
  [
    /\b(?:what is|what's)(?= your (?:(?:account|bank|sign-in|email) )?(?:pin|password|passcode|otp|(?:verification|security|login|one-time|authentication) code)\b)/gi,
    "tell",
  ],
  [
    /\bread(?= (?:me |us |back )(?:your |the |that |this )?(?:(?:one-time|login|verification|security|authentication) )?(?:code|pin|passcode|otp|password)\b)/gi,
    "tell",
  ],
  [
    /\bread(?= (?:the |your |that |this )?(?:(?:one-time|login|verification|security|authentication) )?(?:code|pin|passcode|otp|password) (?:back|to me|to us)\b)/gi,
    "tell",
  ],
  [/\b(?:bit|tinyurl|t|is)\[\.\](?:ly|com|co|gd)\b/gi, "."],
];
// Neutral markers preserve word boundaries and cannot become a new action.
function prepare(raw: string) {
  let text = "";
  const start: number[] = [],
    end: number[] = [];
  for (let i = 0; i < raw.length;) {
    const ch = String.fromCodePoint(raw.codePointAt(i)!);
    const from = i;
    i += ch.length;
    if (hidden.test(ch) && !/[\t-\r]/u.test(ch)) continue;
    const folded = /[！-～]/u.test(ch)
      ? ch.normalize("NFKC")
      : ch === "’"
        ? "'"
        : /[‐‑]/u.test(ch)
          ? "-"
          : /[^\S\r\n]/u.test(ch)
            ? " "
            : ch;
    text += folded;
    for (let j = 0; j < folded.length; j++) {
      start.push(from);
      end.push(i);
    }
  }
  // Fold a small set of Cyrillic lookalikes only in mixed-script cue words.
  text = text.replace(
    /[a-z\u0430\u0435\u043e\u0440\u0441\u0445\u0456]+/gi,
    (word) => {
      if (!/[a-z]/i.test(word) || !/[^\x00-\x7f]/.test(word)) return word;
      const plain = word.replace(
        /[\u0430\u0435\u043e\u0440\u0441\u0445\u0456]/gi,
        (c) =>
          "aeopcxi"[
            "\u0430\u0435\u043e\u0440\u0441\u0445\u0456".indexOf(
              c.toLowerCase(),
            )
          ],
      );
      return /^(?:pay|transfer|password|passcode|pin|otp|code|login|approve|share|send|remote|access|now|urgent)$/i.test(
        plain,
      )
        ? plain
        : word;
    },
  );
  const formatting = text !== raw;
  // Keep rewritten cues distinct from identical user words earlier in the message.
  // Core is case-insensitive. Mapped excerpts always use the original spelling.
  text = text.replace(/[A-Z]/g, (letter) => letter.toLowerCase());
  for (const [rule, alias] of words) {
    text = text.replace(rule, (value: string, offset: number) => {
      const token = (
        alias === "." ? value.replace("[.]", ".") : alias || "#"
      ).toUpperCase();
      // Rewrites never grow the input. Padding leaves every later offset stable.
      const left = start[offset],
        right = end[offset + value.length - 1];
      for (let j = 0; j < token.length; j++) {
        start[offset + j] = left;
        end[offset + j] = right;
      }
      return token.padEnd(value.length, " ");
    });
  }
  function literal(quote: string, at = text.indexOf(quote)) {
    if (at < 0) throw Error("Ungrounded observation");
    return raw.slice(start[at], end[at + quote.length - 1]);
  }
  return { text, literal, formatting };
}

export function reviewInput(raw: string, type: Report["inputType"]) {
  if (raw.length > 10000 || !visible(raw).trim())
    throw Error("Unreadable input");
  if (type === "url") {
    if (hidden.test(raw)) throw Error("Unclear address");
    return assess(raw, type);
  }
  const { text, literal, formatting } = prepare(raw);
  const result = assess(text, type);
  const r = result.report;
  if (text !== raw)
    for (const row of r.evidence) row.excerpt = literal(row.excerpt);
  // An earlier warning can name one credential while a later request names another.
  // Keep Core's original evidence and surface distinct names without quoting values.
  if (r.requestedAction.includes("share a private sign-in detail")) {
    if (describesRequest(raw)) r.limitations.push(conditionalLimit);
    let extra = 0;
    for (const m of text.matchAll(
      /\b(?:password|pin|passcode|otp|(?:login|security|one[- ]time|authentication|verification) code)\b/gi,
    )) {
      const excerpt = literal(m[0], m.index);
      if (
        r.evidence.some(
          (row) => row.excerpt.toLowerCase() === excerpt.toLowerCase(),
        )
      )
        continue;
      r.evidence.push({
        category: "access",
        excerpt,
        explanation:
          "The message mentions another sign-in detail. Keep it private too.",
      });
      if (++extra === 3) break;
    }
  }
  if (formatting) {
    r.limitations.push(
      "Unusual formatting was simplified for matching. Check the original wording independently.",
    );
    if (r.state === "Low apparent risk") {
      r.state = "Needs verification";
      r.requestedAction = "unknown";
    }
  }
  return result;
}
