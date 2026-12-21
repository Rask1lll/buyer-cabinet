import { describe, expect, it } from "vitest";
import { getOrderState, STAGES, type Order, type StageId } from "@/entities/order";
import { getOrder } from "@/entities/order/server";
import { getOrderCopy } from "./copy";

const order = await getOrder();
const copy = (o: Order, stage: StageId) => getOrderCopy(o, getOrderState(o, stage));

describe("тексты заголовка заявки", () => {
  it("1. Заявка получена", () => {
    expect(copy(order, "received")).toEqual({
      headline: "Проверяем заявку",
      note: "Цены и сроки появятся после подбора — сообщим на buyer@example.com.",
      buyerAction: null,
      totalLabel: "Сумма",
    });
  });

  it("2. Подбор товаров", () => {
    expect(copy(order, "matching")).toMatchObject({
      headline: "Подобрано 9 из 10 позиций",
      buyerAction: null,
      totalLabel: "Предварительно",
    });
  });

  it("3. Счёт выставлен, не оплачен — просим оплатить", () => {
    expect(copy(order, "invoiced")).toEqual({
      headline: "Ожидаем оплату",
      note: null,
      buyerAction: "Оплатите счёт DEMO-853933 — после оплаты начнём комплектацию.",
      totalLabel: "К оплате",
    });
  });

  it("4. Комплектация", () => {
    expect(copy(order, "assembly")).toMatchObject({
      headline: "Комплектуем заказ",
      buyerAction: null,
      totalLabel: "Оплачено",
    });
  });

  it("5. Отгружено: не утверждает, что отгружены все 10 позиций", () => {
    const result = copy(order, "shipped");
    expect(result.headline).toBe("Товары из счёта отгружены");
    expect(result.note).toContain("Отгружено 9 из 10 позиций");
    expect(result.note).toContain("«Тройник DN160/110 45°» ещё в подборе");
  });
});

describe("текст действия согласован с доменным правилом", () => {
  const withPaid = (o: Order): Order => ({ ...o, paymentStatus: "paid" });

  it("buyerAction есть тогда и только тогда, когда state.paymentRequired", () => {
    for (const o of [order, withPaid(order)]) {
      for (const { id } of STAGES) {
        const state = getOrderState(o, id);
        expect(getOrderCopy(o, state).buyerAction !== null).toBe(state.paymentRequired);
      }
    }
  });

  it("оплаченный счёт: «Оплата получена»", () => {
    expect(copy(withPaid(order), "invoiced")).toMatchObject({
      headline: "Оплата получена",
      buyerAction: null,
      totalLabel: "Оплачено",
    });
  });
});
