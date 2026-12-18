import { createHandler } from "../../../lib/provider.ts";
export const POST = createHandler({
  APP_ORIGIN: process.env.APP_ORIGIN,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  OPENAI_MODEL: process.env.OPENAI_MODEL,
  PAUSE_AI: process.env.PAUSE_AI,
});
