import { plural, POSITION_FORMS } from "@/lib/format";
import { isMatched, type Order, type SourcePaymentStatus } from "@/lib/order";
import type { StageId } from "@/lib/stages";

/** «not_invoiced» существует только до выставления счёта; дальше — статус из учётной системы. */
export type PaymentStatus = "not_invoiced" | SourcePaymentStatus;

export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  not_invoiced: "Счёт не выставлен",
  unpaid: "Не оплачен",
  paid: "Оплачен",
};

/** Всё, что меняется в интерфейсе при переходе между этапами. */
export interface OrderView {
  stage: StageId;
  payment: PaymentStatus;
  /** Показывать ли подобранные товары, цены и итог. До подбора их нет. */
  showOffers: boolean;
  invoiceAvailable: boolean;
  /** Что происходит сейчас — одной фразой. */
  headline: string;
  /** Короткое уточнение или следующий шаг. */
  note: string | null;
  /** Что должен сделать покупатель. null — от покупателя ничего не требуется. */
  buyerAction: string | null;
  totalLabel: string;
  matchedCount: number;
  totalCount: number;
  pendingCount: number;
}

/**
 * Единственное место, где этап и статус оплаты превращаются в тексты и флаги интерфейса.
 * Инвариант: buyerAction не null тогда и только тогда, когда счёт выставлен и не оплачен.
 */
export function getOrderView(order: Order, stage: StageId): OrderView {
  const totalCount = order.items.length;
  const matchedCount = order.items.filter(isMatched).length;
  const pendingCount = totalCount - matchedCount;
  const pendingNames = order.items
    .filter((item) => !isMatched(item))
    .map((item) => `«${item.clientName}»`)
    .join(", ");
  const positions = `${matchedCount} из ${totalCount} ${plural(totalCount, POSITION_FORMS)}`;

  const base = { stage, matchedCount, totalCount, pendingCount };

  switch (stage) {
    case "received":
      return {
        ...base,
        payment: "not_invoiced",
        showOffers: false,
        invoiceAvailable: false,
        headline: "Проверяем заявку",
        note: `Цены и сроки появятся после подбора — сообщим на ${order.payer.email}.`,
        buyerAction: null,
        totalLabel: "Сумма",
      };
    case "matching":
      return {
        ...base,
        payment: "not_invoiced",
        showOffers: true,
        invoiceAvailable: false,
        headline: `Подобрано ${positions}`,
        note: "Цены предварительные и могут уточниться.",
        buyerAction: null,
        totalLabel: "Предварительно",
      };
    case "invoiced": {
      // Статус оплаты берётся из учётной системы; тексты не должны ему противоречить.
      const isPaid = order.paymentStatus === "paid";
      return {
        ...base,
        payment: order.paymentStatus,
        showOffers: true,
        invoiceAvailable: true,
        headline: isPaid ? "Оплата получена" : "Ожидаем оплату",
        note: isPaid ? "Скоро начнём комплектацию." : null,
        buyerAction: isPaid
          ? null
          : `Оплатите счёт ${order.invoice.number} — после оплаты начнём комплектацию.`,
        totalLabel: isPaid ? "Оплачено" : "К оплате",
      };
    }
    case "assembly":
      return {
        ...base,
        payment: "paid",
        showOffers: true,
        invoiceAvailable: true,
        headline: "Комплектуем заказ",
        note: "Срок отгрузки отсчитывается от даты оплаты.",
        buyerAction: null,
        totalLabel: "Оплачено",
      };
    case "shipped":
      return {
        ...base,
        payment: "paid",
        showOffers: true,
        invoiceAvailable: true,
        headline: pendingCount > 0 ? "Товары из счёта отгружены" : "Заказ отгружен",
        note:
          pendingCount > 0
            ? `Отгружено ${positions}. ${pendingNames} ещё в подборе — пришлём отдельное предложение.`
            : "Все позиции переданы в доставку.",
        buyerAction: null,
        totalLabel: "Оплачено",
      };
  }
}
