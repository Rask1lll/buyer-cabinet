import { sumMatchedTotal } from "../model/items";
import type { Order, OrderItem, SourcePaymentStatus } from "../model/types";
import type { OrderDto, OrderItemDto } from "./order.dto";

function mapItem(dto: OrderItemDto): OrderItem {
  const base = { id: dto.id, clientName: dto.clientName, quantity: dto.quantity, unit: dto.unit };

  if (!Number.isInteger(dto.quantity) || dto.quantity <= 0) {
    throw new Error(`Позиция ${dto.id}: количество должно быть положительным целым`);
  }

  if (dto.status === "pending") {
    return { ...base, status: "pending" };
  }

  if (
    dto.status !== "matched" ||
    dto.supplierName === null ||
    dto.supplierSku === null ||
    dto.unitPriceKopecks === null ||
    dto.lineTotalKopecks === null
  ) {
    throw new Error(`Позиция ${dto.id}: некорректные данные подбора`);
  }

  if (dto.unitPriceKopecks <= 0) {
    throw new Error(`Позиция ${dto.id}: цена должна быть больше нуля`);
  }
  if (dto.unitPriceKopecks * dto.quantity !== dto.lineTotalKopecks) {
    throw new Error(`Позиция ${dto.id}: сумма не равна цене × количество`);
  }

  return {
    ...base,
    status: "matched",
    supplierName: dto.supplierName,
    supplierSku: dto.supplierSku,
    unitPriceKopecks: dto.unitPriceKopecks,
    lineTotalKopecks: dto.lineTotalKopecks,
    shippingEta: dto.shippingEta,
  };
}

function mapPaymentStatus(value: string): SourcePaymentStatus {
  if (value === "unpaid" || value === "paid") return value;
  throw new Error(`Неизвестный статус оплаты: ${value}`);
}

/**
 * Приводит ответ источника к доменной модели и сверяет его.
 * Несогласованные данные (итог, счётчики) — исключение, а не неверная цифра у покупателя.
 */
export function mapOrder(dto: OrderDto): Order {
  if (dto.currency !== "RUB") {
    throw new Error(`Неподдерживаемая валюта: ${dto.currency}`);
  }

  const items = dto.items.map(mapItem);
  const matchedTotalKopecks = sumMatchedTotal(items);
  const matchedCount = items.filter((item) => item.status === "matched").length;

  if (matchedTotalKopecks !== dto.totalKopecks) {
    throw new Error("Итог заявки не совпадает с суммой подобранных позиций");
  }
  if (matchedCount !== dto.processedCount || items.length !== dto.totalCount) {
    throw new Error("Счётчики позиций не совпадают со строками заявки");
  }

  const { payer, supplier, invoice } = dto;
  return {
    number: dto.number,
    paymentStatus: mapPaymentStatus(dto.paymentStatus),
    matchedTotalKopecks,
    payer: {
      name: payer.name,
      inn: payer.inn,
      kpp: payer.kpp,
      address: payer.address,
      email: payer.email,
    },
    supplier: { name: supplier.name, shortName: supplier.shortName, note: supplier.note },
    invoice: { number: invoice.number, url: invoice.url },
    items,
  };
}
