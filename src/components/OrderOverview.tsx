import {
  CircleAlert,
  CircleCheck,
  CircleDashed,
  Clock,
  Inbox,
  PackageOpen,
  ReceiptText,
  Search,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { InvoiceLink } from "@/components/InvoiceLink";
import { formatRub, plural, POSITION_FORMS } from "@/lib/format";
import type { Order } from "@/lib/order";
import { PAYMENT_STATUS, type OrderView, type PaymentStatus, type StageId } from "@/lib/status";

const STAGE_ICON: Record<StageId, LucideIcon> = {
  received: Inbox,
  matching: Search,
  invoiced: ReceiptText,
  assembly: PackageOpen,
  shipped: Truck,
};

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

/**
 * Верх страницы: номер заявки и что происходит — слева,
 * сумма, оплата и счёт — справа. Каждый факт показан ровно один раз.
 */
export function OrderOverview({ order, view }: { order: Order; view: OrderView }) {
  const StageIcon = STAGE_ICON[view.stage];
  const PaymentIcon = PAYMENT_ICON[view.payment];

  return (
    <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_auto]">
      <div>
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-zinc-950 sm:text-[32px]">
          Заявка № {order.number}
        </h1>

        <div key={view.stage} className="mt-4 motion-safe:animate-fade-in">
          <p className="flex items-center gap-2.5 text-lg font-medium text-zinc-900">
            <StageIcon aria-hidden="true" className="size-5 shrink-0 text-zinc-400" />
            {view.headline}
          </p>
          {view.note && <p className="mt-1 pl-7.5 text-sm text-zinc-500">{view.note}</p>}
          {view.buyerAction && (
            <p className="mt-3 flex items-start gap-2.5 text-sm font-medium text-amber-800">
              <CircleAlert aria-hidden="true" className="mt-px size-5 shrink-0 text-amber-600" />
              {view.buyerAction}
            </p>
          )}
        </div>
      </div>

      <section
        aria-label="Сумма и оплата"
        className="border-t border-zinc-200 pt-6 lg:min-w-64 lg:border-t-0 lg:border-l lg:pt-1 lg:pl-8"
      >
        <p className="text-sm text-zinc-500">{view.totalLabel}</p>
        {view.showOffers ? (
          <div key={view.totalLabel} className="motion-safe:animate-fade-in">
            <p className="mt-0.5 text-[32px] font-semibold leading-none tracking-tight text-zinc-950 tabular-nums">
              {formatRub(order.matchedTotalKopecks)}
            </p>
            <p className="mt-2 text-[13px] leading-snug text-zinc-500">
              {view.matchedCount} из {view.totalCount} позиций
              {view.pendingCount > 0 && (
                <>
                  <br />
                  ещё {view.pendingCount} {plural(view.pendingCount, POSITION_FORMS)} в подборе —
                  итог может измениться
                </>
              )}
            </p>
          </div>
        ) : (
          <p className="mt-1 text-sm text-zinc-700">появится после подбора</p>
        )}

        <p
          className={`mt-4 flex items-center gap-2 text-sm font-medium transition-colors duration-300 ${PAYMENT_COLOR[view.payment]}`}
        >
          <PaymentIcon aria-hidden="true" className="size-4 shrink-0" />
          <span>
            <span className="sr-only">Оплата: </span>
            {PAYMENT_STATUS[view.payment].label}
          </span>
          {view.invoiceAvailable && (
            <span className="font-normal text-zinc-400">· {order.invoice.number}</span>
          )}
        </p>

        {view.invoiceAvailable && (
          <InvoiceLink
            invoice={order.invoice}
            variant={view.buyerAction ? "primary" : "secondary"}
            className="mt-4 w-full sm:w-auto lg:w-full"
          />
        )}
      </section>
    </div>
  );
}
