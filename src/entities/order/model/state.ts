import { isMatched } from "./items";
import { stageIndex, type StageId } from "./stage";
import type { Order, SourcePaymentStatus } from "./types";

/** «not_invoiced» существует только до выставления счёта; дальше — статус из учётной системы. */
export type PaymentStatus = "not_invoiced" | SourcePaymentStatus;

/**
 * Состояние заявки на этапе: что известно покупателю и что от него требуется.
 * Только факты и правила, без текстов интерфейса — формулировки живут в виджетах.
 */
export interface OrderState {
  stage: StageId;
  payment: PaymentStatus;
  /** Видны ли предложения поставщика, цены и итог. До подбора их нет. */
  offersVisible: boolean;
  invoiceAvailable: boolean;
  /** Требуется ли от покупателя оплата: счёт выставлен и не оплачен. */
  paymentRequired: boolean;
  matchedCount: number;
  totalCount: number;
  pendingCount: number;
}

/**
 * Единственное место, где этап и статус оплаты сводятся в правила интерфейса.
 * Инварианты:
 * - до выставления счёта оплата — «счёт не выставлен», счёт недоступен;
 * - на этапе счёта статус оплаты берётся из учётной системы;
 * - комплектация и отгрузка начинаются только после оплаты;
 * - оплата требуется тогда и только тогда, когда счёт выставлен и не оплачен.
 */
export function getOrderState(order: Order, stage: StageId): OrderState {
  const index = stageIndex(stage);
  const invoicedIndex = stageIndex("invoiced");
  const invoiceAvailable = index >= invoicedIndex;
  const payment: PaymentStatus = !invoiceAvailable
    ? "not_invoiced"
    : index === invoicedIndex
      ? order.paymentStatus
      : "paid";

  const totalCount = order.items.length;
  const matchedCount = order.items.filter(isMatched).length;

  return {
    stage,
    payment,
    offersVisible: stage !== "received",
    invoiceAvailable,
    paymentRequired: invoiceAvailable && payment === "unpaid",
    matchedCount,
    totalCount,
    pendingCount: totalCount - matchedCount,
  };
}
