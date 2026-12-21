import { ArrowRight, CircleAlert } from "lucide-react";
import { InvoiceLink } from "@/components/InvoiceLink";
import { StageTracker } from "@/components/StageTracker";
import type { Invoice } from "@/lib/order";
import type { OrderView } from "@/lib/status";

/** Главный блок: что происходит, нужно ли что-то сделать и что будет дальше. */
export function OrderStatus({ view, invoice }: { view: OrderView; invoice: Invoice }) {
  return (
    <section
      aria-labelledby="status-heading"
      className="rounded-xl border border-zinc-200 bg-white"
    >
      <div className="p-5 sm:p-6">
        <p className="text-[13px] font-medium text-zinc-500">Статус заявки</p>
        <h2
          id="status-heading"
          className="mt-1 text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl"
        >
          {view.headline}
        </h2>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-zinc-600">
          {view.description}
        </p>

        {view.buyerAction ? (
          <div className="mt-5 flex flex-col gap-4 rounded-lg border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3">
              <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber-600" />
              <div>
                <p className="text-sm font-semibold text-amber-950">Требуется ваше действие</p>
                <p className="mt-0.5 text-sm leading-relaxed text-amber-900">{view.buyerAction}</p>
              </div>
            </div>
            {view.invoiceAvailable && (
              <div className="shrink-0 pl-8 sm:pl-0">
                <InvoiceLink invoice={invoice} />
              </div>
            )}
          </div>
        ) : (
          <p className="mt-4 text-sm text-zinc-500">
            <span className="font-medium text-zinc-700">От вас ничего не требуется.</span>
          </p>
        )}

        <p className="mt-3 flex items-start gap-2 text-sm text-zinc-600">
          <ArrowRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-zinc-400" />
          <span>
            <span className="text-zinc-500">Дальше: </span>
            {view.nextStep}
          </span>
        </p>
      </div>

      <div className="border-t border-zinc-100 px-5 py-5 sm:px-6">
        <h3 className="sr-only">Этапы обработки</h3>
        <StageTracker current={view.stage} />
      </div>
    </section>
  );
}
