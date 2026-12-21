import {
  Building2,
  CircleAlert,
  CircleCheck,
  CircleDashed,
  Clock,
  CreditCard,
  Loader,
  Store,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { InvoiceLink } from "@/components/InvoiceLink";
import { StageTracker } from "@/components/StageTracker";
import { formatRub, plural, POSITION_FORMS } from "@/lib/format";
import { supplier, type Order } from "@/lib/order";
import { PAYMENT_STATUS, type OrderView, type PaymentStatus } from "@/lib/status";

const PAYMENT_ICON: Record<PaymentStatus, LucideIcon> = {
  not_invoiced: CircleDashed,
  unpaid: Clock,
  paid: CircleCheck,
};

const PAYMENT_COLOR: Record<PaymentStatus, string> = {
  not_invoiced: "text-zinc-500",
  unpaid: "text-amber-700",
  paid: "text-emerald-700",
};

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
export function OrderHeader({ order, view }: { order: Order; view: OrderView }) {
  const { payer, invoice } = order;
  const PaymentIcon = PAYMENT_ICON[view.payment];
  const isDone = view.stage === "shipped";
  const StatusIcon = view.buyerAction ? CircleAlert : isDone ? CircleCheck : Loader;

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

            <div key={view.stage} className="mt-2 motion-safe:animate-fade-in" aria-live="polite">
              <p className="flex items-center gap-2 text-[15px] font-medium text-zinc-900">
                <StatusIcon
                  aria-hidden="true"
                  className={`size-4 shrink-0 ${
                    view.buyerAction
                      ? "text-amber-600"
                      : isDone
                        ? "text-emerald-600"
                        : "text-blue-600"
                  }`}
                />
                {view.headline}
              </p>
              {(view.note ?? view.buyerAction) && (
                <p
                  className={`mt-1 max-w-2xl pl-6 text-sm text-pretty ${
                    view.buyerAction ? "font-medium text-amber-800" : "text-zinc-500"
                  }`}
                >
                  {view.buyerAction ?? view.note}
                </p>
              )}
            </div>
          </div>

          {view.invoiceAvailable && (
            <InvoiceLink
              invoice={invoice}
              variant={view.buyerAction ? "primary" : "secondary"}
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

          <Facet icon={Wallet} label={view.totalLabel}>
            {view.showOffers ? (
              <>
                <span className="block text-xl leading-7 font-semibold tracking-tight text-zinc-950 tabular-nums">
                  {formatRub(order.matchedTotalKopecks)}
                </span>
                <span className="block text-[13px] whitespace-nowrap text-zinc-500">
                  за {view.matchedCount} из {view.totalCount}{" "}
                  {plural(view.totalCount, POSITION_FORMS)}
                  {view.pendingCount > 0 && <span className="block">итог может измениться</span>}
                </span>
              </>
            ) : (
              <span className="block leading-7 text-zinc-500">после подбора</span>
            )}
          </Facet>

          <Facet icon={CreditCard} label="Оплата">
            <span
              className={`flex items-center gap-1.5 leading-7 font-medium transition-colors duration-300 ${PAYMENT_COLOR[view.payment]}`}
            >
              <PaymentIcon aria-hidden="true" className="size-4 shrink-0" />
              {PAYMENT_STATUS[view.payment].label}
            </span>
            <span className="block text-[13px] text-zinc-500">
              {view.invoiceAvailable ? `Счёт ${invoice.number}` : "после подбора товаров"}
            </span>
          </Facet>
        </dl>
      </div>

      <div className="border-t border-zinc-100 px-5 pt-4 pb-4 sm:px-6">
        <h2 className="sr-only">Этапы обработки заявки</h2>
        <StageTracker current={view.stage} />
      </div>
    </section>
  );
}
