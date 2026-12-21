import type { StageId } from "@/entities/order";

/** Сценарий, который соответствует учебным данным: счёт выставлен и не оплачен. */
export const DEFAULT_SCENARIO: StageId = "invoiced";

/** Каждый сценарий — отдельный маршрут: /scenarios/received, /scenarios/invoiced и т. д. */
export function scenarioHref(stage: StageId): string {
  return `/scenarios/${stage}`;
}
