/*
 * Доменная модель заявки. Чистые типы: не знают ни о JSON, ни о React, ни о Next.js.
 * Источник данных (сейчас статический JSON, позже API) обязан привести ответ к этим типам.
 */

/** Статус оплаты, как его сообщает учётная система. */
export type SourcePaymentStatus = "unpaid" | "paid";

interface BaseItem {
  id: number;
  clientName: string;
  quantity: number;
  unit: string;
}

/** Позиция, для которой подобран товар поставщика: цена и сумма известны. */
export interface MatchedItem extends BaseItem {
  status: "matched";
  supplierName: string;
  supplierSku: string;
  unitPriceKopecks: number;
  lineTotalKopecks: number;
  shippingEta: string | null;
}

/** Позиция, которая ещё ожидает подбора: цены нет (это не ноль). */
export interface PendingItem extends BaseItem {
  status: "pending";
}

export type OrderItem = MatchedItem | PendingItem;

export interface Payer {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
}

export interface Supplier {
  name: string;
  /** Короткое название для шапки платформы. */
  shortName: string;
  note: string;
}

export interface Invoice {
  number: string;
  url: string;
}

export interface Order {
  number: string;
  paymentStatus: SourcePaymentStatus;
  /** Сумма по подобранным позициям в копейках, рассчитанная из строк. */
  matchedTotalKopecks: number;
  payer: Payer;
  supplier: Supplier;
  invoice: Invoice;
  items: OrderItem[];
}
