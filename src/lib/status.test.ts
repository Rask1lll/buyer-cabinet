import { describe, expect, it } from "vitest";
import rawOrder from "@/data/order.json";
import { order, parseOrder } from "@/lib/order";
import {
  DEFAULT_STAGE,
  getStageProgress,
  getStageTitle,
  isStageId,
  scenarioHref,
  STAGES,
  type StageId,
} from "@/lib/stages";
import { getOrderView } from "@/lib/status";

const ids = STAGES.map((stage) => stage.id);

describe("этапы", () => {
  it("пять этапов в фиксированном порядке", () => {
    expect(ids).toEqual(["received", "matching", "invoiced", "assembly", "shipped"]);
  });

  it("isStageId принимает только известные этапы", () => {
    for (const id of ids) expect(isStageId(id)).toBe(true);
    expect(isStageId("bogus")).toBe(false);
    expect(isStageId("")).toBe(false);
  });

  it("сценарий по умолчанию соответствует учебным данным (счёт выставлен, не оплачен)", () => {
    expect(DEFAULT_STAGE).toBe("invoiced");
    expect(order.paymentStatus).toBe("unpaid");
    expect(scenarioHref(DEFAULT_STAGE)).toBe("/scenarios/invoiced");
  });

  it("getStageTitle", () => {
    expect(getStageTitle("shipped")).toBe("Отгружено");
  });

  it("getStageProgress: прошлые — done, текущий — current, будущие — upcoming", () => {
    expect(ids.map((id) => getStageProgress(id, "invoiced"))).toEqual([
      "done",
      "done",
      "current",
      "upcoming",
      "upcoming",
    ]);
    expect(ids.map((id) => getStageProgress(id, "received"))[0]).toBe("current");
  });

  it("getStageProgress: на последнем этапе все этапы пройдены", () => {
    expect(ids.map((id) => getStageProgress(id, "shipped"))).toEqual(Array(5).fill("done"));
  });
});

describe("сценарии", () => {
  const view = (stage: StageId) => getOrderView(order, stage);

  it("1. Заявка получена: без цен, счёта и действий покупателя", () => {
    expect(view("received")).toMatchObject({
      payment: "not_invoiced",
      showOffers: false,
      invoiceAvailable: false,
      buyerAction: null,
      headline: "Проверяем заявку",
    });
  });

  it("2. Подбор товаров: предварительные цены, счёта ещё нет", () => {
    expect(view("matching")).toMatchObject({
      payment: "not_invoiced",
      showOffers: true,
      invoiceAvailable: false,
      buyerAction: null,
      headline: "Подобрано 9 из 10 позиций",
      totalLabel: "Предварительно",
    });
  });

  it("3. Счёт выставлен: не оплачен, покупатель должен оплатить", () => {
    const v = view("invoiced");
    expect(v).toMatchObject({
      payment: "unpaid",
      showOffers: true,
      invoiceAvailable: true,
      headline: "Ожидаем оплату",
      totalLabel: "К оплате",
    });
    expect(v.buyerAction).toContain("DEMO-853933");
  });

  it("4. Комплектация: оплачено, действий не требуется", () => {
    expect(view("assembly")).toMatchObject({
      payment: "paid",
      invoiceAvailable: true,
      buyerAction: null,
      headline: "Комплектуем заказ",
      totalLabel: "Оплачено",
    });
  });

  it("5. Отгружено: не утверждает, что отгружены все 10 позиций", () => {
    const v = view("shipped");
    expect(v).toMatchObject({ payment: "paid", buyerAction: null });
    expect(v.headline).toBe("Товары из счёта отгружены");
    expect(v.note).toContain("Отгружено 9 из 10 позиций");
    expect(v.note).toContain("«Тройник DN160/110 45°» ещё в подборе");
  });

  it("счётчики одинаковы во всех сценариях", () => {
    for (const id of ids) {
      expect(view(id)).toMatchObject({ matchedCount: 9, totalCount: 10, pendingCount: 1 });
    }
  });
});

describe("согласованность статусов обработки, оплаты и действий", () => {
  const paidOrder = parseOrder({ ...structuredClone(rawOrder), paymentStatus: "paid" });
  const orders = [order, paidOrder];

  it("действие покупателя требуется тогда и только тогда, когда счёт выставлен и не оплачен", () => {
    for (const o of orders) {
      for (const id of ids) {
        const v = getOrderView(o, id);
        expect(v.buyerAction !== null).toBe(v.invoiceAvailable && v.payment === "unpaid");
      }
    }
  });

  it("статус «счёт не выставлен» — только пока счёта нет", () => {
    for (const o of orders) {
      for (const id of ids) {
        const v = getOrderView(o, id);
        expect(v.payment === "not_invoiced").toBe(!v.invoiceAvailable);
      }
    }
  });

  it("после оплаты этапы комплектации и отгрузки всегда «оплачен»", () => {
    for (const o of orders) {
      expect(getOrderView(o, "assembly").payment).toBe("paid");
      expect(getOrderView(o, "shipped").payment).toBe("paid");
    }
  });

  it("если учётная система сообщает об оплате, на этапе счёта не просим оплатить", () => {
    expect(getOrderView(paidOrder, "invoiced")).toMatchObject({
      payment: "paid",
      buyerAction: null,
      headline: "Оплата получена",
      totalLabel: "Оплачено",
    });
  });
});
