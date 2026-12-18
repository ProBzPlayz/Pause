import { z } from "zod";
export const choices = {
  device: [
    "Remote access can expose private data.",
    "Unverified software may affect your device.",
  ],
  money: [
    "A payment could be difficult to reverse.",
    "A transfer can put funds beyond recovery.",
  ],
  access: [
    "A login code may grant account access.",
    "Sign-in approval could let someone else in.",
  ],
  pressure: [
    "A deadline leaves less time to check.",
    "Pressure can discourage a second opinion.",
  ],
  destination: [
    "A visible address cannot confirm the destination.",
    "Link text alone cannot establish ownership.",
  ],
  authority: [
    "A title does not confirm identity.",
    "A claimed role can be imitated.",
  ],
  privacy: [
    "Private details can be reused.",
    "Identity details could be misused.",
  ],
  context: ["Context may be missing.", "The sender remains unverified."],
};
export const category = z.enum(
  Object.keys(choices) as [keyof typeof choices, ...(keyof typeof choices)[]],
);
export const request = z.strictObject({
  categories: z.array(category).min(1).max(24),
});
export const answer = z.strictObject({
  explanations: z.array(
    z.strictObject({ evidenceIndex: z.number().int(), text: z.string() }),
  ),
});
export function validate(raw: unknown, cats: (keyof typeof choices)[]) {
  const a = answer.parse(raw).explanations;
  if (
    a.length !== cats.length ||
    a.some(
      (r, i) => r.evidenceIndex !== i || !choices[cats[i]].includes(r.text),
    )
  )
    throw Error("Rejected");
  return a;
}
