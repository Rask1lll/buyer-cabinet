import { describe, expect, it } from "vitest";
import { isMatched, sumMatchedTotal } from "./items";
import type { OrderItem } from "./types";

const matched = (id: number, lineTotalKopecks: number): OrderItem => ({
  id,
  clientName: `Позиция ${id}`,
  quantity: 1,
  unit: "шт.",
  status: "matched",
  supplierName: "Товар",
  supplierSku: "SKU",
  unitPriceKopecks: lineTotalKopecks,
  lineTotalKopecks,
  shippingEta: null,
});
const pending: OrderItem = {
  id: 3,
  clientName: "Позиция 3",
  quantity: 2,
  unit: "шт.",
  status: "pending",
};

describe("позиции", () => {
  it("isMatched различает подобранные и ожидающие", () => {
    expect(isMatched(matched(1, 100))).toBe(true);
    expect(isMatched(pending)).toBe(false);
  });

  it("итог считается только по подобранным позициям", () => {
    expect(sumMatchedTotal([matched(1, 1_630_400), matched(2, 2_896_000), pending])).toBe(
      4_526_400,
    );
  });

  it("пустой список — ноль", () => {
    expect(sumMatchedTotal([])).toBe(0);
  });
});
