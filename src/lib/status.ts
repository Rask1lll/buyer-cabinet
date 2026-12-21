import { formatRub, plural, POSITION_FORMS } from "@/lib/format";
import { isMatched, type Order, type SourcePaymentStatus } from "@/lib/order";

/**
 * Этапы обработки заявки глазами покупателя.
 * Оплата — отдельная ось (PaymentStatus), а не этап: так покупатель видит,
 * что «счёт выставлен» и «счёт оплачен» — разные факты.
 */
export const STAGES = [
  { id: "received", title: "Заявка получена", hint: "Проверяем список" },
  { id: "matching", title: "Подбор товаров", hint: "Ищем у поставщиков" },
  { id: "invoiced", title: "Счёт выставлен", hint: "Ждём оплату" },
  { id: "assembly", title: "Комплектация", hint: "Собираем заказ" },
  { id: "shipped", title: "Отгружено", hint: "Передано в доставку" },
] as const;

export type StageId = (typeof STAGES)[number]["id"];
export type StageProgress = "done" | "current" | "upcoming";

/** «not_invoiced» существует только до выставления счёта; дальше — статус из учётной системы. */
export type PaymentStatus = "not_invoiced" | SourcePaymentStatus;

export type Tone = "neutral" | "info" | "warning" | "success";

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: Tone }> = {
  not_invoiced: { label: "Счёт ещё не выставлен", tone: "neutral" },
  unpaid: { label: "Не оплачен", tone: "warning" },
  paid: { label: "Оплачен", tone: "success" },
};

/** Состояние, которое соответствует учебным данным order.json: счёт есть, оплаты нет. */
export const DEFAULT_STAGE: StageId = "invoiced";

export function parseStage(value: string | string[] | undefined): StageId {
  return STAGES.find((stage) => stage.id === value)?.id ?? DEFAULT_STAGE;
}

export function getStageProgress(stage: StageId, current: StageId): StageProgress {
  const index = STAGES.findIndex((s) => s.id === stage);
  const currentIndex = STAGES.findIndex((s) => s.id === current);
  // Последний этап, будучи достигнутым, означает завершение заявки.
  const isFinished = current === "shipped";
  if (index < currentIndex || (isFinished && index === currentIndex)) return "done";
  return index === currentIndex ? "current" : "upcoming";
}

/** Всё, что меняется в интерфейсе при переходе между этапами. */
export interface OrderView {
  stage: StageId;
  stageTitle: string;
  payment: PaymentStatus;
  /** Показывать ли подобранные товары, цены и итог. До подбора их нет. */
  showOffers: boolean;
  invoiceAvailable: boolean;
  headline: string;
  description: string;
  /** Что должен сделать покупатель. null — от покупателя ничего не требуется. */
  buyerAction: string | null;
  nextStep: string;
  totalLabel: string;
  matchedCount: number;
  totalCount: number;
  pendingCount: number;
}

export function getOrderView(order: Order, stage: StageId): OrderView {
  const totalCount = order.items.length;
  const matchedCount = order.items.filter(isMatched).length;
  const pendingCount = totalCount - matchedCount;
  const total = formatRub(order.matchedTotalKopecks);
  const pendingLine =
    pendingCount > 0
      ? `По ${pendingCount === 1 ? "оставшейся позиции" : "оставшимся позициям"} пришлём отдельное предложение.`
      : "";

  const base = {
    stage,
    stageTitle: STAGES.find((s) => s.id === stage)!.title,
    matchedCount,
    totalCount,
    pendingCount,
  };

  switch (stage) {
    case "received":
      return {
        ...base,
        payment: "not_invoiced",
        showOffers: false,
        invoiceAvailable: false,
        headline: "Заявка получена",
        description: `В заявке ${totalCount} ${plural(totalCount, POSITION_FORMS)}. Менеджер проверит список и подберёт товары у поставщиков — цены и сроки отгрузки появятся на этой странице.`,
        buyerAction: null,
        nextStep: `Когда предложение будет готово, напишем на ${order.payer.email}.`,
        totalLabel: "Итог",
      };
    case "matching":
      return {
        ...base,
        payment: "not_invoiced",
        showOffers: true,
        invoiceAvailable: false,
        headline: `Подбираем товары: ${matchedCount} из ${totalCount}`,
        description:
          "По большинству позиций уже есть предложения поставщиков — проверьте, что товары соответствуют вашей заявке. Итог предварительный.",
        buyerAction: null,
        nextStep: "Выставим счёт на подобранные позиции.",
        totalLabel: "Предварительный итог",
      };
    case "invoiced":
      return {
        ...base,
        payment: order.paymentStatus,
        showOffers: true,
        invoiceAvailable: true,
        headline: "Счёт выставлен, ждём оплату",
        description:
          `В счёт вошли ${matchedCount} подобранных ${plural(matchedCount, POSITION_FORMS)}. ${pendingLine}`.trim(),
        buyerAction: `Оплатите счёт ${order.invoice.number} на сумму ${total}. Комплектация начнётся после поступления оплаты.`,
        nextStep: "После оплаты соберём заказ и передадим в доставку.",
        totalLabel: "Сумма счёта",
      };
    case "assembly":
      return {
        ...base,
        payment: "paid",
        showOffers: true,
        invoiceAvailable: true,
        headline: "Оплата получена, комплектуем заказ",
        description:
          "Срок отгрузки отсчитывается от даты оплаты и зависит от позиции — он указан в каждой строке.",
        buyerAction: null,
        nextStep: "Сообщим, когда заказ будет передан в доставку.",
        totalLabel: "Оплачено",
      };
    case "shipped":
      return {
        ...base,
        payment: "paid",
        showOffers: true,
        invoiceAvailable: true,
        headline: "Заказ отгружен",
        description: `Все ${matchedCount} ${plural(matchedCount, POSITION_FORMS)} из счёта переданы в доставку.`,
        buyerAction: null,
        nextStep: pendingLine || "Заявка выполнена полностью.",
        totalLabel: "Оплачено",
      };
  }
}
