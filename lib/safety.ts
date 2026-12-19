import { z } from "zod";
import { category, validate } from "./options.ts";
import type { Report } from "./core.ts";
import { reviewInput } from "./review-input.ts";
const text = z.string().trim().min(1);
const schema = z.strictObject({
  version: z.literal(1),
  inputType: z.enum(["url", "message", "screenshot"]),
  state: z.enum(["High risk", "Needs verification", "Low apparent risk"]),
  source: z.enum(["core", "core_with_ai"]),
  requestedAction: text,
  evidence: z
    .array(z.strictObject({ category, excerpt: text, explanation: text }))
    .min(1),
  limitations: z.array(text).min(1),
  nextStep: text,
  avoid: z.array(text).min(1),
});
export function checked(input: string, type: Report["inputType"]) {
  return review(input, type).report;
}
export function review(input: string, type: Report["inputType"]) {
  const { report: r, why } = reviewInput(input, type);
  schema.parse(r);
  if (r.evidence.some((e) => !input.includes(e.excerpt)))
    throw Error("Cannot ground evidence.");
  return { report: r, why };
}
export function enrich(r: Report, data: unknown) {
  const items = validate(
    data,
    r.evidence.map((e) => e.category),
  );
  return schema.parse({
    ...r,
    source: "core_with_ai",
    evidence: r.evidence.map((e, i) => ({
      ...e,
      explanation: e.explanation + " " + items[i].text,
    })),
  });
}
