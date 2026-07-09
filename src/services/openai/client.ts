import OpenAI from "openai";

import { env } from "@/lib/config/env";

let client: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  if (!env.OPENAI_API_KEY) {
    throw new Error("OpenAI is not configured. Set OPENAI_API_KEY.");
  }
  if (!client) {
    client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  }
  return client;
}

