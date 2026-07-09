import type { AIProvider } from "../types";
import { AIReportError } from "../types";
import { OpenAIProvider } from "./openai-provider";

export class GeminiProvider implements AIProvider {
  readonly name = "gemini" as const;

  isAvailable(): boolean {
    return Boolean(process.env.GEMINI_API_KEY);
  }

  async generateJSON<T>(): Promise<T> {
    throw new AIReportError(
      "provider_unavailable",
      "Gemini provider is not yet implemented.",
      false,
    );
  }

  async generateText(): Promise<string> {
    throw new AIReportError(
      "provider_unavailable",
      "Gemini provider is not yet implemented.",
      false,
    );
  }
}

export class GroqProvider implements AIProvider {
  readonly name = "groq" as const;

  isAvailable(): boolean {
    return Boolean(process.env.GROQ_API_KEY);
  }

  async generateJSON<T>(): Promise<T> {
    throw new AIReportError(
      "provider_unavailable",
      "Groq provider is not yet implemented.",
      false,
    );
  }

  async generateText(): Promise<string> {
    throw new AIReportError(
      "provider_unavailable",
      "Groq provider is not yet implemented.",
      false,
    );
  }
}

let providerInstance: AIProvider | null = null;

export function getAIProvider(name?: string): AIProvider {
  const providerName = name ?? process.env.AI_PROVIDER ?? "openai";

  if (providerInstance && providerInstance.name === providerName) {
    return providerInstance;
  }

  switch (providerName) {
    case "gemini":
      providerInstance = new GeminiProvider();
      break;
    case "groq":
      providerInstance = new GroqProvider();
      break;
    case "openai":
    default:
      providerInstance = new OpenAIProvider();
      break;
  }

  return providerInstance;
}

export function resetAIProvider(): void {
  providerInstance = null;
}
