import { describe, expect, it } from "vitest";
import { DEFAULT_SCENARIO, scenarioHref } from "./routes";

describe("маршруты сценариев", () => {
  it("по умолчанию — сценарий учебных данных: счёт выставлен", () => {
    expect(DEFAULT_SCENARIO).toBe("invoiced");
    expect(scenarioHref(DEFAULT_SCENARIO)).toBe("/scenarios/invoiced");
  });

  it("у каждого сценария свой путь", () => {
    expect(scenarioHref("shipped")).toBe("/scenarios/shipped");
  });
});
