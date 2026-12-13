import type { BrowserContext } from "playwright";

export function guardLocalRequests(
  context: BrowserContext,
  base: string,
  options?: { adScript?: string; replayOrigin?: string }
): Promise<string[]>;
