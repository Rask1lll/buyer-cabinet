import { isMatched, positionsWord, type Order, type OrderState } from "@/entities/order";

/** Тексты заголовка заявки: что происходит, что дальше, что сделать покупателю. */
export interface OrderCopy {
  /** Что происходит сейчас — одной фразой. */
  headline: string;
  /** Короткое уточнение или следующий шаг. */
  note: string | null;
  /** Что должен сделать покупатель. null — ничего не требуется (зеркало state.paymentRequired). */
  buyerAction: string | null;
  /** Подпись к сумме. */
  totalLabel: string;
}

/**
 * Формулировки для покупателя. Решения (статус оплаты, нужна ли оплата) принимает
 * доменная getOrderState — здесь они только превращаются в текст.
 */
export function getOrderCopy(order: Order, state: OrderState): OrderCopy {
  const { matchedCount, totalCount, pendingCount } = state;
  const positions = `${matchedCount} из ${totalCount} ${positionsWord(totalCount)}`;
  const buyerAction = state.paymentRequired
    ? `Оплатите счёт ${order.invoice.number} — после оплаты начнём комплектацию.`
    : null;

  switch (state.stage) {
    case "received":
      return {
        headline: "Проверяем заявку",
        note: `Цены и сроки появятся после подбора — сообщим на ${order.payer.email}.`,
        buyerAction,
        totalLabel: "Сумма",
      };
    case "matching":
      return {
        headline: `Подобрано ${positions}`,
        note: "Цены предварительные и могут уточниться.",
        buyerAction,
        totalLabel: "Предварительно",
      };
    case "invoiced":
      return state.paymentRequired
        ? { headline: "Ожидаем оплату", note: null, buyerAction, totalLabel: "К оплате" }
        : {
            headline: "Оплата получена",
            note: "Скоро начнём комплектацию.",
            buyerAction,
            totalLabel: "Оплачено",
          };
    case "assembly":
      return {
        headline: "Комплектуем заказ",
        note: "Срок отгрузки отсчитывается от даты оплаты.",
        buyerAction,
        totalLabel: "Оплачено",
      };
    case "shipped": {
      if (pendingCount === 0) {
        return {
          headline: "Заказ отгружен",
          note: "Все позиции переданы в доставку.",
          buyerAction,
          totalLabel: "Оплачено",
        };
      }
      const pendingNames = order.items
        .filter((item) => !isMatched(item))
        .map((item) => `«${item.clientName}»`)
        .join(", ");
      return {
        headline: "Товары из счёта отгружены",
        note: `Отгружено ${positions}. ${pendingNames} ещё в подборе — пришлём отдельное предложение.`,
        buyerAction,
        totalLabel: "Оплачено",
      };
    }
  }
}
