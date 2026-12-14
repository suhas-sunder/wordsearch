import { describe, expect, test } from "vitest";
import { specialtyProfile, specialtyReadinessLabel, specialtyRoutes } from "@/content/specialty";

describe("unavailable specialty choices", () => {
  test("names all three unavailable formats before users follow a generator link", () => {
    const unavailable = specialtyRoutes.filter(route => route.implementation === "scaffold");
    expect(unavailable).toHaveLength(3);
    for (const route of unavailable) {
      const presentation = specialtyProfile(route);
      expect(presentation.readiness).toBe("unavailable");
      expect(specialtyReadinessLabel(route)).toBe("Format not available yet");
      expect(presentation.title).not.toContain("Generator");
      expect(presentation.input).toContain("unavailable");
    }
  });
  test("provides a visitor label and input rules without changing metadata", () => {
    for (const route of specialtyRoutes) {
      const before = JSON.stringify(route);
      const presentation = specialtyProfile(route);
      expect(presentation.title).toBeTruthy();
      expect(presentation.input).toBeTruthy();
      if (route.implementation === "experimental") expect(presentation.example).toBeTruthy();
      expect(JSON.stringify(route)).toBe(before);
    }
  });
});
