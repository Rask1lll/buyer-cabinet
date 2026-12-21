import { Info } from "lucide-react";
import { InvoiceLink } from "@/components/InvoiceLink";
import { StatusBadge } from "@/components/StatusBadge";
import { formatRub, plural, POSITION_FORMS } from "@/lib/format";
import type { Order } from "@/lib/order";
import { PAYMENT_STATUS, type OrderView } from "@/lib/status";

/** Итог и оплата: сумма, сколько позиций в неё вошло, статус оплаты и счёт. */
export function OrderSummary({ order, view }: { order: Order; view: OrderView }) {
  const payment = PAYMENT_STATUS[view.payment];

  return (
    <section
      aria-labelledby="summary-heading"
      className="rounded-xl border border-zinc-200 bg-white"
    >
      <h2 id="summary-heading" className="sr-only">
        Итог и оплата
      </h2>

      <div className="p-5">
        <p className="text-[13px] font-medium text-zinc-500">{view.totalLabel}</p>
        {view.showOffers ? (
          <>
            <p className="mt-1 text-3xl font-semibold tracking-tight text-zinc-900 tabular-nums">
              {formatRub(order.matchedTotalKopecks)}
            </p>
            <p className="mt-1 text-sm text-zinc-600">
              за {view.matchedCount} из {view.totalCount} позиций
            </p>
          </>
        ) : (
          <p className="mt-1 text-sm text-zinc-600">Появится после подбора товаров.</p>
        )}

        {view.showOffers && view.pendingCount > 0 && (
          <p className="mt-4 flex gap-2 rounded-lg bg-zinc-50 p-3 text-[13px] leading-relaxed text-zinc-600">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-zinc-400" />
            <span>
              Сумма указана только за подобранные позиции. Ещё {view.pendingCount}{" "}
              {plural(view.pendingCount, POSITION_FORMS)} в подборе — когда поставщик назовёт цену,
              общая стоимость заявки может измениться.
            </span>
          </p>
        )}
      </div>

      <dl className="border-t border-zinc-100 px-5 py-4 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-zinc-500">Оплата</dt>
          <dd>
            <StatusBadge tone={payment.tone}>{payment.label}</StatusBadge>
          </dd>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <dt className="text-zinc-500">Счёт</dt>
          <dd className="text-right font-medium text-zinc-900">
            {view.invoiceAvailable ? (
              order.invoice.number
            ) : (
              <span className="font-normal text-zinc-500">формируется после подбора</span>
            )}
          </dd>
        </div>
      </dl>

      {view.invoiceAvailable && (
        <div className="border-t border-zinc-100 p-5">
          <InvoiceLink
            invoice={order.invoice}
            variant={view.buyerAction ? "secondary" : "primary"}
            className="w-full"
          />
          <p className="mt-2 text-xs text-zinc-500">{order.invoice.note}</p>
        </div>
      )}
    </section>
  );
}
