/**
 * Формат заявки на границе с источником данных — так её отдаёт учётная система.
 * Строковые статусы и nullable-поля намеренно «сырые»: проверка и приведение
 * к доменным типам — задача mapOrder, а не того, кто прислал данные.
 */
export interface OrderItemDto {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: string;
}

export interface OrderDto {
  number: string;
  paymentStatus: string;
  processedCount: number;
  totalCount: number;
  currency: string;
  totalKopecks: number;
  payer: { name: string; inn: string; kpp: string; address: string; email: string };
  supplier: { name: string; shortName: string; note: string };
  invoice: { number: string; url: string };
  items: OrderItemDto[];
}
