import {
  Building2,
  CircleAlert,
  CircleCheck,
  CreditCard,
  Loader,
  Store,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import {
  PaymentStatusLabel,
  positionsWord,
  StageTracker,
  type Order,
  type OrderState,
} from "@/entities/order";
import { InvoiceLink } from "@/features/download-invoice";
import { formatRub } from "@/shared/lib/format";
import { getOrderCopy } from "../model/copy";

/** Одна ячейка области ключевых фактов: подпись с иконкой и значение. */
function Facet({
  icon: Icon,
  label,
  className = "",
  children,
}: {
  icon: LucideIcon;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`min-w-0 lg:px-6 lg:first:pl-0 lg:last:pr-0 ${className}`}>
      <dt className="flex items-center gap-1.5 text-xs text-zinc-500">
        <Icon aria-hidden="true" className="size-3.5 shrink-0" />
        {label}
      </dt>
      <dd className="mt-1.5 text-sm text-zinc-700">{children}</dd>
    </div>
  );
}

/**
 * Заголовок объекта (Object Page header): номер, что происходит, действие со счётом,
 * ключевые факты (покупатель, поставщик, стоимость, оплата) и этапы обработки.
 */
export function OrderHeader({ order, state }: { order: Order; state: OrderState }) {
  const { payer, supplier, invoice } = order;
  const copy = getOrderCopy(order, state);
  const isDone = state.stage === "shipped";
  const StatusIcon = state.paymentRequired ? CircleAlert : isDone ? CircleCheck : Loader;

  return (
    <section
      aria-labelledby="order-title"
      className="rounded-lg border border-zinc-200 bg-white shadow-[0_1px_2px_rgb(0_0_0/0.03)]"
    >
      <div className="px-5 pt-5 pb-5 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1
              id="order-title"
              className="text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums"
            >
              Заявка № {order.number}
            </h1>

            <div key={state.stage} className="mt-2 motion-safe:animate-fade-in" aria-live="polite">
              <p className="flex items-center gap-2 text-[15px] font-medium text-zinc-900">
                <StatusIcon
                  aria-hidden="true"
                  className={`size-4 shrink-0 ${
                    state.paymentRequired
                      ? "text-amber-600"
                      : isDone
                        ? "text-emerald-600"
                        : "text-blue-600"
                  }`}
                />
                {copy.headline}
              </p>
              {(copy.buyerAction ?? copy.note) && (
                <p
                  className={`mt-1 max-w-2xl pl-6 text-sm text-pretty ${
                    copy.buyerAction ? "font-medium text-amber-800" : "text-zinc-500"
                  }`}
                >
                  {copy.buyerAction ?? copy.note}
                </p>
              )}
            </div>
          </div>

          {state.invoiceAvailable && (
            <InvoiceLink
              invoice={invoice}
              variant={state.paymentRequired ? "primary" : "secondary"}
              className="w-full shrink-0 sm:w-auto"
            />
          )}
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-zinc-100 pt-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto_auto] lg:gap-y-0 lg:divide-x lg:divide-zinc-100">
          <Facet
            icon={Building2}
            label="Покупатель и плательщик"
            className="col-span-2 lg:col-span-1"
          >
            <span className="block font-medium text-zinc-950">{payer.name}</span>
            <span className="mt-0.5 block text-[13px] text-zinc-500 tabular-nums">
              ИНН {payer.inn} · КПП {payer.kpp}
            </span>
            <span className="block text-[13px] text-zinc-500">
              {payer.address} · {payer.email}
            </span>
          </Facet>

          <Facet icon={Store} label="Поставщик" className="col-span-2 lg:col-span-1">
            <span className="block font-medium text-zinc-950">{supplier.name}</span>
            <span className="mt-0.5 block text-[13px] text-zinc-500">{supplier.note}</span>
          </Facet>

          <Facet icon={Wallet} label={copy.totalLabel}>
            {state.offersVisible ? (
              <>
                <span className="block text-xl leading-7 font-semibold tracking-tight text-zinc-950 tabular-nums">
                  {formatRub(order.matchedTotalKopecks)}
                </span>
                <span className="block text-[13px] whitespace-nowrap text-zinc-500">
                  за {state.matchedCount} из {state.totalCount} {positionsWord(state.totalCount)}
                  {state.pendingCount > 0 && <span className="block">итог может измениться</span>}
                </span>
              </>
            ) : (
              <span className="block leading-7 text-zinc-500">после подбора</span>
            )}
          </Facet>

          <Facet icon={CreditCard} label="Оплата">
            <PaymentStatusLabel status={state.payment} />
            <span className="block text-[13px] text-zinc-500">
              {state.invoiceAvailable ? `Счёт ${invoice.number}` : "после подбора товаров"}
            </span>
          </Facet>
        </dl>
      </div>

      <div className="border-t border-zinc-100 px-5 pt-4 pb-4 sm:px-6">
        <h2 className="sr-only">Этапы обработки заявки</h2>
        <StageTracker current={state.stage} />
      </div>
    </section>
  );
}
