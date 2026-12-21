import rawOrder from "@/data/order.json";

/** Статус подбора строки заявки, как он приходит из учётной системы. */
export type ItemStatus = "matched" | "pending";

/** Статус оплаты из учётной системы. */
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
  note: string;
}

export interface Invoice {
  number: string;
  filename: string;
  url: string;
  note: string;
}

export interface Order {
  number: string;
  paymentStatus: SourcePaymentStatus;
  currency: "RUB";
  /** Сумма по подобранным позициям, рассчитанная из строк (сверена с исходным totalKopecks). */
  matchedTotalKopecks: number;
  payer: Payer;
  invoice: Invoice;
  items: OrderItem[];
}

export type RawOrder = typeof rawOrder;
type RawItem = RawOrder["items"][number];

function parseItem(raw: RawItem): OrderItem {
  const base: BaseItem = {
    id: raw.id,
    clientName: raw.clientName,
    quantity: raw.quantity,
    unit: raw.unit,
  };

  if (!Number.isInteger(raw.quantity) || raw.quantity <= 0) {
    throw new Error(`Позиция ${raw.id}: количество должно быть положительным целым`);
  }

  if (raw.status === "pending") {
    return { ...base, status: "pending" };
  }

  if (
    raw.status !== "matched" ||
    raw.supplierName === null ||
    raw.supplierSku === null ||
    raw.unitPriceKopecks === null ||
    raw.lineTotalKopecks === null
  ) {
    throw new Error(`Позиция ${raw.id}: некорректные данные подбора`);
  }

  if (raw.unitPriceKopecks <= 0) {
    throw new Error(`Позиция ${raw.id}: цена должна быть больше нуля`);
  }
  if (raw.unitPriceKopecks * raw.quantity !== raw.lineTotalKopecks) {
    throw new Error(`Позиция ${raw.id}: сумма не равна цене × количество`);
  }

  return {
    ...base,
    status: "matched",
    supplierName: raw.supplierName,
    supplierSku: raw.supplierSku,
    unitPriceKopecks: raw.unitPriceKopecks,
    lineTotalKopecks: raw.lineTotalKopecks,
    shippingEta: raw.shippingEta,
  };
}

function parsePaymentStatus(value: string): SourcePaymentStatus {
  if (value === "unpaid" || value === "paid") return value;
  throw new Error(`Неизвестный статус оплаты: ${value}`);
}

/**
 * Приводит учебный JSON к строгим типам и сверяет данные.
 * Несогласованные данные (итог, счётчики) роняют сборку, а не попадают покупателю.
 */
export function parseOrder(raw: RawOrder): Order {
  if (raw.currency !== "RUB") {
    throw new Error(`Неподдерживаемая валюта: ${raw.currency}`);
  }

  const items = raw.items.map(parseItem);
  const matched = items.filter(isMatched);
  const matchedTotalKopecks = matched.reduce((sum, item) => sum + item.lineTotalKopecks, 0);

  if (matchedTotalKopecks !== raw.totalKopecks) {
    throw new Error("Итог заявки не совпадает с суммой подобранных позиций");
  }
  if (matched.length !== raw.processedCount || items.length !== raw.totalCount) {
    throw new Error("Счётчики позиций не совпадают со строками заявки");
  }

  return {
    number: raw.number,
    paymentStatus: parsePaymentStatus(raw.paymentStatus),
    currency: "RUB",
    matchedTotalKopecks,
    payer: {
      name: raw.payer.name,
      inn: raw.payer.inn,
      kpp: raw.payer.kpp,
      address: raw.payer.address,
      email: raw.payer.email,
      note: raw.payer.note,
    },
    invoice: {
      number: raw.invoice.number,
      filename: raw.invoice.filename,
      url: raw.invoice.url,
      note: raw.invoice.note,
    },
    items,
  };
}

export function isMatched(item: OrderItem): item is MatchedItem {
  return item.status === "matched";
}

export const order: Order = parseOrder(rawOrder);

/** Поставщика нет в order.json — он указан только в учебном счёте invoice-demo.pdf. */
export const supplier = {
  name: "ООО Учебный поставщик",
  brand: "Учебный поставщик",
  note: "Вымышленная организация",
} as const;
