import { Package } from "lucide-react";
import { Suspense } from "react";
import { OrderScreen } from "@/components/OrderScreen";
import { order } from "@/lib/order";

export default function OrderPage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
              <Package aria-hidden="true" className="size-4" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold text-zinc-900">
                Учебный поставщик
              </span>
              <span className="block text-xs text-zinc-500">Кабинет покупателя</span>
            </span>
          </div>
          <p className="hidden min-w-0 truncate text-right text-sm text-zinc-600 sm:block">
            {order.payer.name}
          </p>
        </div>
      </header>

      <Suspense
        fallback={<p className="px-6 py-10 text-center text-sm text-zinc-500">Загружаем заявку…</p>}
      >
        <OrderScreen searchParams={searchParams} />
      </Suspense>
    </>
  );
}
