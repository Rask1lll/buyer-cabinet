import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getOrderState, getStageTitle, isStageId, STAGES } from "@/entities/order";
import { getOrder } from "@/entities/order/server";
import { OrderHeader } from "@/widgets/order-header";
import { PositionsList } from "@/widgets/order-positions";

/** Пять сценариев собираются статически на этапе сборки. */
export function generateStaticParams() {
  return STAGES.map((stage) => ({ scenario: stage.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/scenarios/[scenario]">): Promise<Metadata> {
  const [{ scenario }, order] = await Promise.all([params, getOrder()]);
  const suffix = isStageId(scenario) ? ` — ${getStageTitle(scenario)}` : "";
  return { title: `Заявка № ${order.number}${suffix}` };
}

/**
 * Страница заявки по схеме Object Page. Слой app только связывает данные с виджетами:
 * получить заявку → вычислить состояние этапа → отрисовать.
 */
export default async function ScenarioPage({ params }: PageProps<"/scenarios/[scenario]">) {
  const { scenario } = await params;
  if (!isStageId(scenario)) notFound();

  const order = await getOrder();
  const state = getOrderState(order, scenario);

  return (
    <div className="grid gap-4 motion-safe:animate-fade-in">
      <OrderHeader order={order} state={state} />
      <PositionsList order={order} state={state} />
    </div>
  );
}
