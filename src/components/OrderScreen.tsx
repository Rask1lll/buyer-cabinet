import { DemoStateSelect } from "@/components/DemoStateSelect";
import { OrderHeader } from "@/components/OrderHeader";
import { PositionsList } from "@/components/PositionsList";
import { order } from "@/lib/order";
import { getOrderView, parseStage } from "@/lib/status";

/**
 * Страница заявки по схеме Object Page: заголовок объекта с ключевыми фактами
 * и этапами, затем секция позиций. Зависит от демо-состояния в URL (?state=…).
 */
export async function OrderScreen({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const stage = parseStage((await searchParams).state);
  const view = getOrderView(order, stage);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-4 sm:px-6 sm:py-6">
      <OrderHeader order={order} view={view} />

      {/* Ключ по этапу: при смене сценария позиции плавно появляются заново. */}
      <div key={stage} className="mt-4 motion-safe:animate-fade-in">
        <PositionsList order={order} view={view} />
      </div>

      <footer className="mt-4 flex flex-col-reverse items-start justify-between gap-3 px-1 sm:flex-row sm:items-center">
        <p className="text-xs text-zinc-400">Реквизиты и счёт учебные, не для реальных платежей.</p>
        <DemoStateSelect current={stage} />
      </footer>
    </main>
  );
}
