import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrderHeader } from "@/components/OrderHeader";
import { PositionsList } from "@/components/PositionsList";
import { order } from "@/lib/order";
import { getStageTitle, isStageId, STAGES } from "@/lib/stages";
import { getOrderView } from "@/lib/status";

/** Пять сценариев собираются статически на этапе сборки. */
export function generateStaticParams() {
  return STAGES.map((stage) => ({ scenario: stage.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/scenarios/[scenario]">): Promise<Metadata> {
  const { scenario } = await params;
  const suffix = isStageId(scenario) ? ` — ${getStageTitle(scenario)}` : "";
  return { title: `Заявка № ${order.number}${suffix}` };
}

/**
 * Страница заявки по схеме Object Page: заголовок объекта с ключевыми фактами
 * и этапами, затем секция позиций.
 */
export default async function ScenarioPage({ params }: PageProps<"/scenarios/[scenario]">) {
  const { scenario } = await params;
  if (!isStageId(scenario)) notFound();

  const view = getOrderView(order, scenario);

  return (
    <div className="grid gap-4 motion-safe:animate-fade-in">
      <OrderHeader order={order} view={view} />
      <PositionsList order={order} view={view} />
    </div>
  );
}
