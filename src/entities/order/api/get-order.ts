import type { Order } from "../model/types";
import { mapOrder } from "./map-order";
import { staticOrderDto } from "./static/source";

/**
 * Текущая заявка покупателя. Единственная точка, которую нужно поменять при переходе
 * на реальный backend — например, на fetch(`${API_URL}/orders/${id}`) с последующим mapOrder.
 * Сигнатура уже асинхронная, поэтому вызывающий код и UI не изменятся.
 */
export async function getOrder(): Promise<Order> {
  return mapOrder(staticOrderDto);
}
