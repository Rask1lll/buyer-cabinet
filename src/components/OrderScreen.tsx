import { DemoStateSelect } from "@/components/DemoStateSelect";
import { OrderOverview } from "@/components/OrderOverview";
import { PayerDetails } from "@/components/PayerDetails";
import { PositionsList } from "@/components/PositionsList";
import { StageTracker } from "@/components/StageTracker";
import { order } from "@/lib/order";
import { getOrderView, parseStage } from "@/lib/status";

/** Часть страницы, зависящая от демо-состояния в URL (?state=…). */
export async function OrderScreen({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const stage = parseStage((await searchParams).state);
  const view = getOrderView(order, stage);

  return (
    <>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-24 sm:px-8 sm:pt-12">
        <OrderOverview order={order} view={view} />

        <div className="mt-10">
          <StageTracker current={stage} />
        </div>

        {/* Ключ по этапу: при смене сценария таблица плавно появляется заново. */}
        <div key={stage} className="mt-12 motion-safe:animate-fade-in">
          <PositionsList order={order} view={view} />
        </div>

        <div className="mt-12">
          <PayerDetails payer={order.payer} />
        </div>

        <p className="mt-10 text-xs text-zinc-400">
          Реквизиты и счёт учебные, не для реальных платежей.
        </p>
      </main>

      <DemoStateSelect current={stage} />
    </>
  );
}
