import { describe, expect, it } from "vitest";
import { formatRange, formatRub, plural } from "./format";

const POSITION_FORMS = ["позиция", "позиции", "позиций"] as const;

/** Intl ставит неразрывные пробелы; для сравнения приводим их к обычным. */
const plain = (text: string) => text.replace(/\s/g, " ");

describe("formatRub", () => {
  it("форматирует итог заявки без копеек", () => {
    expect(plain(formatRub(13_178_600))).toBe("131 786 ₽");
  });

  it("форматирует цены позиций", () => {
    expect(plain(formatRub(203_800))).toBe("2 038 ₽");
    expect(plain(formatRub(862_100))).toBe("8 621 ₽");
  });

  it("показывает копейки двумя знаками, если они есть", () => {
    expect(plain(formatRub(1_250))).toBe("12,50 ₽");
    expect(plain(formatRub(1_205))).toBe("12,05 ₽");
  });

  it("форматирует ноль", () => {
    expect(plain(formatRub(0))).toBe("0 ₽");
  });

  it("не принимает дробные копейки", () => {
    expect(() => formatRub(10.5)).toThrow();
  });
});

describe("plural", () => {
  it.each([
    [1, "позиция"],
    [2, "позиции"],
    [4, "позиции"],
    [5, "позиций"],
    [9, "позиций"],
    [10, "позиций"],
    [11, "позиций"],
    [14, "позиций"],
    [21, "позиция"],
    [22, "позиции"],
    [111, "позиций"],
  ])("%i → %s", (count, form) => {
    expect(plural(count, POSITION_FORMS)).toBe(form);
  });
});

describe("formatRange", () => {
  it("заменяет дефис в диапазоне на тире", () => {
    expect(formatRange("2-3 рабочих дня после оплаты")).toBe("2–3 рабочих дня после оплаты");
    expect(formatRange("5 - 7 дней")).toBe("5–7 дней");
  });

  it("не трогает текст без диапазона", () => {
    expect(formatRange("Тройник DN160/110 45°")).toBe("Тройник DN160/110 45°");
  });
});
