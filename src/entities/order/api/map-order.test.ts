import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isMatched } from "../model/items";
import { getOrder } from "./get-order";
import { mapOrder } from "./map-order";
import type { OrderDto } from "./order.dto";
import { staticOrderDto } from "./static/source";

const clone = (): OrderDto => structuredClone(staticOrderDto);
const order = mapOrder(clone());

/** Строка CSV по RFC 4180: поля в кавычках могут содержать запятые и удвоенные кавычки. */
function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (quoted) {
      if (char === '"' && line[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      fields.push(field);
      field = "";
    } else field += char;
  }
  fields.push(field);
  return fields;
}

describe("учебные данные", () => {
  it("содержат 10 позиций: 9 подобраны, 1 ожидает подбора", () => {
    expect(order.items).toHaveLength(10);
    expect(order.items.filter(isMatched)).toHaveLength(9);
  });

  it("предварительный итог — 131 786 ₽ (сумма строк подобранных позиций)", () => {
    const sum = order.items.filter(isMatched).reduce((acc, i) => acc + i.lineTotalKopecks, 0);
    expect(sum).toBe(13_178_600);
    expect(order.matchedTotalKopecks).toBe(13_178_600);
  });

  it("в каждой подобранной строке сумма = цена × количество", () => {
    for (const item of order.items.filter(isMatched)) {
      expect(item.lineTotalKopecks).toBe(item.unitPriceKopecks * item.quantity);
    }
  });

  it("у неподобранной позиции нет цены и суммы (а не ноль)", () => {
    const pending = order.items.find((item) => !isMatched(item));
    expect(pending).toMatchObject({
      id: 10,
      clientName: "Тройник DN160/110 45°",
      status: "pending",
    });
    expect(pending).not.toHaveProperty("unitPriceKopecks");
    expect(pending).not.toHaveProperty("lineTotalKopecks");
  });

  it("совпадают с positions.csv построчно", () => {
    const csv = readFileSync(new URL("./static/positions.csv", import.meta.url), "utf8")
      .replace(/^\uFEFF/, "")
      .trim()
      .split(/\r?\n/)
      .slice(1)
      .map(parseCsvLine);

    expect(csv).toHaveLength(order.items.length);
    for (const [index, row] of csv.entries()) {
      const item = staticOrderDto.items[index];
      expect(row).toHaveLength(10);
      expect(Number(row[0])).toBe(item.id);
      expect(row[1]).toBe(item.clientName);
      expect(Number(row[4])).toBe(item.quantity);
      expect(row[9]).toBe(item.status);
      expect(row[2] === "" ? null : row[2]).toBe(item.supplierName);
      expect(row[6] === "" ? null : Number(row[6])).toBe(item.unitPriceKopecks);
      expect(row[7] === "" ? null : Number(row[7])).toBe(item.lineTotalKopecks);
    }
  });
});

describe("mapOrder отклоняет несогласованные данные", () => {
  it("принимает исходный JSON", () => {
    expect(() => mapOrder(clone())).not.toThrow();
  });

  it("сумма строки не равна цене × количество", () => {
    const raw = clone();
    raw.items[0].lineTotalKopecks = 1;
    expect(() => mapOrder(raw)).toThrow(/цене × количество/);
  });

  it("итог заявки не совпадает с суммой строк", () => {
    const raw = clone();
    raw.totalKopecks += 100;
    expect(() => mapOrder(raw)).toThrow(/Итог заявки/);
  });

  it("счётчики позиций не совпадают", () => {
    const raw = clone();
    raw.processedCount = 10;
    expect(() => mapOrder(raw)).toThrow(/Счётчики/);
  });

  it("подобранная позиция без цены", () => {
    const raw = clone();
    raw.items[0].unitPriceKopecks = null;
    expect(() => mapOrder(raw)).toThrow(/данные подбора/);
  });

  it("неизвестный статус позиции", () => {
    const raw = clone();
    raw.items[0].status = "lost";
    expect(() => mapOrder(raw)).toThrow(/данные подбора/);
  });

  it("нулевая цена", () => {
    const raw = clone();
    raw.items[0].unitPriceKopecks = 0;
    raw.items[0].lineTotalKopecks = 0;
    expect(() => mapOrder(raw)).toThrow(/больше нуля/);
  });

  it("неположительное количество", () => {
    const raw = clone();
    raw.items[9].quantity = 0;
    expect(() => mapOrder(raw)).toThrow(/количество/);
  });

  it("неизвестный статус оплаты", () => {
    const raw = clone();
    raw.paymentStatus = "refunded";
    expect(() => mapOrder(raw)).toThrow(/статус оплаты/);
  });

  it("другая валюта", () => {
    const raw = clone();
    raw.currency = "USD";
    expect(() => mapOrder(raw)).toThrow(/валюта/);
  });
});

describe("getOrder", () => {
  it("отдаёт доменную заявку из статического источника", async () => {
    const result = await getOrder();
    expect(result.number).toBe("853933");
    expect(result.supplier.name).toBe("ООО Учебный поставщик");
    expect(result.invoice).toEqual({ number: "DEMO-853933", url: "/materials/invoice-demo.pdf" });
  });
});
