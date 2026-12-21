import { plural, POSITION_FORMS } from "@/lib/format";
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

export type Tone = "neutral" | "warning" | "success";

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: Tone }> = {
  not_invoiced: { label: "Счёт не выставлен", tone: "neutral" },
  unpaid: { label: "Не оплачен", tone: "warning" },
  paid: { label: "Оплачен", tone: "success" },
};

/** Состояние, которое соответствует учебным данным order.json: счёт есть, оплаты нет. */
export const DEFAULT_STAGE: StageId = "invoiced";

export function isStageId(value: string): value is StageId {
  return STAGES.some((stage) => stage.id === value);
}

/** Каждый сценарий — отдельный маршрут: /scenarios/received, /scenarios/invoiced и т. д. */
export function scenarioHref(stage: StageId): string {
  return `/scenarios/${stage}`;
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

export function getOrderView(order: Order, stage: StageId): OrderView {
  const totalCount = order.items.length;
  const matchedCount = order.items.filter(isMatched).length;
  const pendingCount = totalCount - matchedCount;
  const pendingNames = order.items
    .filter((item) => !isMatched(item))
    .map((item) => `«${item.clientName}»`)
    .join(", ");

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
        headline: `Подобрано ${matchedCount} из ${totalCount} ${plural(totalCount, POSITION_FORMS)}`,
        note: "Цены предварительные и могут уточниться.",
        buyerAction: null,
        totalLabel: "Предварительно",
      };
    case "invoiced":
      return {
        ...base,
        payment: order.paymentStatus,
        showOffers: true,
        invoiceAvailable: true,
        headline: "Ожидаем оплату",
        note: null,
        buyerAction: `Оплатите счёт ${order.invoice.number} — после оплаты начнём комплектацию.`,
        totalLabel: "К оплате",
      };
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
            ? `Отгружено ${matchedCount} из ${totalCount} ${plural(totalCount, POSITION_FORMS)}. ${pendingNames} ещё в подборе — пришлём отдельное предложение.`
            : "Все позиции переданы в доставку.",
        buyerAction: null,
        totalLabel: "Оплачено",
      };
  }
}
