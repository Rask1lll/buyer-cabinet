/*
 * Public API сущности «Заявка»: доменная модель, правила статусов и UI сущности.
 * Не тянет источник данных, поэтому безопасен для клиентских компонентов и proxy.
 * Получение данных — отдельная точка входа `@/entities/order/server`.
 */
export type {
  Invoice,
  MatchedItem,
  Order,
  OrderItem,
  Payer,
  PendingItem,
  SourcePaymentStatus,
  Supplier,
} from "./model/types";
export { isMatched, sumMatchedTotal } from "./model/items";
export {
  getStageProgress,
  getStageTitle,
  isStageId,
  STAGES,
  type StageId,
  type StageProgress,
} from "./model/stage";
export { getOrderState, type OrderState, type PaymentStatus } from "./model/state";
export { positionsWord } from "./lib/positions";
export { PaymentStatusLabel } from "./ui/PaymentStatusLabel";
export { StageTracker } from "./ui/StageTracker";
