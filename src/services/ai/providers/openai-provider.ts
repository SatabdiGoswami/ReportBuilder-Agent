import { getOpenAIClient } from "@/services/openai/client";
import { hasOpenAIConfig } from "@/lib/config/env";

import type { GenerateJSONOptions, GenerateTextOptions } from "../types";
import { BaseAIProvider } from "./base";

const DEFAULT_MODEL = "gpt-4o-mini";
const TIMEOUT_MS = 60_000;

export class OpenAIProvider extends BaseAIProvider {
  readonly name = "openai" as const;

  isAvailable(): boolean {
    return hasOpenAIConfig();
  }

  async generateJSON<T>(options: GenerateJSONOptions): Promise<T> {
    try {
      const client = getOpenAIClient();
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

      const response = await client.chat.completions.create(
        {
          model: process.env.OPENAI_MODEL ?? DEFAULT_MODEL,
          messages: [
            { role: "system", content: options.systemPrompt },
            { role: "user", content: options.userPrompt },
          ],
          response_format: { type: "json_object" },
          temperature: options.temperature ?? 0.5,
          max_tokens: options.maxTokens ?? 2000,
        },
        { signal: controller.signal },
      );

      clearTimeout(timeout);

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error("Empty response from OpenAI");
      }

      return JSON.parse(content) as T;
    } catch (error) {
      this.handleError(error);
    }
  }

  async generateText(options: GenerateTextOptions): Promise<string> {
    try {
      const client = getOpenAIClient();
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

      const stream = await client.chat.completions.create(
        {
          model: process.env.OPENAI_MODEL ?? DEFAULT_MODEL,
          messages: [
            { role: "system", content: options.systemPrompt },
            { role: "user", content: options.userPrompt },
          ],
          temperature: options.temperature ?? 0.5,
          max_tokens: options.maxTokens ?? 4000,
          stream: true,
        },
        { signal: controller.signal },
      );

      let fullText = "";

      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content ?? "";
        fullText += delta;
        options.onChunk?.(delta);
      }

      clearTimeout(timeout);

      if (!fullText.trim()) {
        throw new Error("Empty response from OpenAI");
      }

      return fullText;
    } catch (error) {
      this.handleError(error);
    }
  }
}
