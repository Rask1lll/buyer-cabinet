import { DemoSwitcher } from "@/components/DemoSwitcher";
import { OrderStatus } from "@/components/OrderStatus";
import { OrderSummary } from "@/components/OrderSummary";
import { PayerDetails } from "@/components/PayerDetails";
import { PositionsList } from "@/components/PositionsList";
import { StatusBadge } from "@/components/StatusBadge";
import { order } from "@/lib/order";
import { getOrderView, parseStage, PAYMENT_STATUS } from "@/lib/status";

/** Часть страницы, зависящая от демо-состояния в URL (?state=…). */
export async function OrderScreen({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const stage = parseStage((await searchParams).state);
  const view = getOrderView(order, stage);
  const payment = PAYMENT_STATUS[view.payment];

  return (
    <>
      <DemoSwitcher current={stage} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">
            Заявка № {order.number}
          </h1>
          <div className="flex flex-wrap gap-2">
            <StatusBadge tone={stage === "shipped" ? "success" : "info"}>
              {view.stageTitle}
            </StatusBadge>
            <StatusBadge tone={payment.tone}>{payment.label}</StatusBadge>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <div className="lg:col-start-1">
            <OrderStatus view={view} invoice={order.invoice} />
          </div>

          <aside
            aria-label="Итог, оплата и реквизиты"
            className="grid gap-6 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1"
          >
            <OrderSummary order={order} view={view} />
            <div className="hidden lg:block">
              <PayerDetails payer={order.payer} />
            </div>
          </aside>

          <div className="lg:col-start-1">
            <PositionsList order={order} view={view} />
          </div>

          {/* На телефоне и планшете реквизиты идут после позиций: они нужны реже. */}
          <div className="lg:hidden">
            <PayerDetails payer={order.payer} />
          </div>
        </div>
      </main>
    </>
  );
}
