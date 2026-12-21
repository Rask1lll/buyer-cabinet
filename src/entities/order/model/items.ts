import type { MatchedItem, OrderItem } from "./types";

export function isMatched(item: OrderItem): item is MatchedItem {
  return item.status === "matched";
}

/** Итог по подобранным позициям. Деньги — целые копейки, без плавающей точки. */
export function sumMatchedTotal(items: readonly OrderItem[]): number {
  return items.filter(isMatched).reduce((sum, item) => sum + item.lineTotalKopecks, 0);
}
