/*
 * Этапы и маршруты сценариев. Модуль без зависимостей от данных заявки,
 * поэтому его можно импортировать и в proxy.ts, и в клиентских компонентах.
 */

/**
 * Этапы обработки заявки глазами покупателя.
 * Оплата — отдельная ось (PaymentStatus), а не этап: так покупатель видит,
 * что «счёт выставлен» и «счёт оплачен» — разные факты.
 */
export const STAGES = [
  { id: "received", title: "Заявка получена" },
  { id: "matching", title: "Подбор товаров" },
  { id: "invoiced", title: "Счёт выставлен" },
  { id: "assembly", title: "Комплектация" },
  { id: "shipped", title: "Отгружено" },
] as const;

export type StageId = (typeof STAGES)[number]["id"];
export type StageProgress = "done" | "current" | "upcoming";

/** Состояние, которое соответствует учебным данным order.json: счёт есть, оплаты нет. */
export const DEFAULT_STAGE: StageId = "invoiced";

export function isStageId(value: string): value is StageId {
  return STAGES.some((stage) => stage.id === value);
}

function stageIndex(stage: StageId): number {
  return STAGES.findIndex((s) => s.id === stage);
}

export function getStageTitle(stage: StageId): string {
  return STAGES[stageIndex(stage)].title;
}

/** Каждый сценарий — отдельный маршрут: /scenarios/received, /scenarios/invoiced и т. д. */
export function scenarioHref(stage: StageId): string {
  return `/scenarios/${stage}`;
}

export function getStageProgress(stage: StageId, current: StageId): StageProgress {
  const index = stageIndex(stage);
  const currentIndex = stageIndex(current);
  // Последний этап, будучи достигнутым, означает завершение заявки.
  const isFinished = current === "shipped";
  if (index < currentIndex || (isFinished && index === currentIndex)) return "done";
  return index === currentIndex ? "current" : "upcoming";
}
