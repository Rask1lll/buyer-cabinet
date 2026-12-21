import { describe, expect, it } from "vitest";
import { mapOrder } from "../api/map-order";
import { staticOrderDto } from "../api/static/source";
import { STAGES } from "./stage";
import { getOrderState } from "./state";

const ids = STAGES.map((stage) => stage.id);
const order = mapOrder(staticOrderDto);
const paidOrder = mapOrder({ ...structuredClone(staticOrderDto), paymentStatus: "paid" });
const orders = [order, paidOrder];

describe("состояние заявки в пяти сценариях", () => {
  it("1. Заявка получена: без предложений, счёта и оплаты", () => {
    expect(getOrderState(order, "received")).toMatchObject({
      payment: "not_invoiced",
      offersVisible: false,
      invoiceAvailable: false,
      paymentRequired: false,
    });
  });

  it("2. Подбор товаров: предложения видны, счёта ещё нет", () => {
    expect(getOrderState(order, "matching")).toMatchObject({
      payment: "not_invoiced",
      offersVisible: true,
      invoiceAvailable: false,
      paymentRequired: false,
    });
  });

  it("3. Счёт выставлен: статус из учётной системы — не оплачен, нужна оплата", () => {
    expect(getOrderState(order, "invoiced")).toMatchObject({
      payment: "unpaid",
      offersVisible: true,
      invoiceAvailable: true,
      paymentRequired: true,
    });
  });

  it("4. Комплектация: оплачено", () => {
    expect(getOrderState(order, "assembly")).toMatchObject({
      payment: "paid",
      invoiceAvailable: true,
      paymentRequired: false,
    });
  });

  it("5. Отгружено: оплачено, действий не требуется", () => {
    expect(getOrderState(order, "shipped")).toMatchObject({
      payment: "paid",
      invoiceAvailable: true,
      paymentRequired: false,
    });
  });

  it("счётчики одинаковы во всех сценариях: 9 подобрано, 1 в подборе", () => {
    for (const id of ids) {
      expect(getOrderState(order, id)).toMatchObject({
        matchedCount: 9,
        totalCount: 10,
        pendingCount: 1,
      });
    }
  });
});

describe("согласованность обработки, оплаты и действия покупателя", () => {
  it("оплата требуется тогда и только тогда, когда счёт выставлен и не оплачен", () => {
    for (const o of orders) {
      for (const id of ids) {
        const state = getOrderState(o, id);
        expect(state.paymentRequired).toBe(state.invoiceAvailable && state.payment === "unpaid");
      }
    }
  });

  it("«счёт не выставлен» — только пока счёта нет", () => {
    for (const o of orders) {
      for (const id of ids) {
        const state = getOrderState(o, id);
        expect(state.payment === "not_invoiced").toBe(!state.invoiceAvailable);
      }
    }
  });

  it("комплектация и отгрузка — всегда после оплаты", () => {
    for (const o of orders) {
      expect(getOrderState(o, "assembly").payment).toBe("paid");
      expect(getOrderState(o, "shipped").payment).toBe("paid");
    }
  });

  it("если учётная система сообщает об оплате, на этапе счёта оплата не требуется", () => {
    expect(getOrderState(paidOrder, "invoiced")).toMatchObject({
      payment: "paid",
      paymentRequired: false,
    });
  });
});
