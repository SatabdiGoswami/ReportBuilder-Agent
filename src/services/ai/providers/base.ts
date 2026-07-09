import type { AIProvider, GenerateJSONOptions, GenerateTextOptions } from "../types";
import { AIReportError } from "../types";

export abstract class BaseAIProvider implements AIProvider {
  abstract readonly name: AIProvider["name"];

  abstract isAvailable(): boolean;

  abstract generateJSON<T>(options: GenerateJSONOptions): Promise<T>;

  abstract generateText(options: GenerateTextOptions): Promise<string>;

  protected handleError(error: unknown): never {
    if (error instanceof AIReportError) throw error;

    const message = error instanceof Error ? error.message : "Unknown AI error";

    if (message.includes("429") || message.toLowerCase().includes("rate limit")) {
      throw new AIReportError(
        "rate_limit",
        "AI rate limit reached. Please try again in a moment.",
        true,
      );
    }

    if (
      message.includes("timeout") ||
      message.includes("ETIMEDOUT") ||
      message.includes("ECONNRESET")
    ) {
      throw new AIReportError(
        "api_timeout",
        "AI request timed out. Please try again.",
        true,
      );
    }

    if (message.includes("fetch") || message.includes("network")) {
      throw new AIReportError(
        "network_error",
        "Network error while contacting AI service.",
        true,
      );
    }

    throw new AIReportError("unknown", message, true);
  }
}
