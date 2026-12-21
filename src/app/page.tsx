import { Suspense } from "react";
import { OrderScreen } from "@/components/OrderScreen";

export default function OrderPage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <header className="border-b border-zinc-200">
        <div className="mx-auto flex h-12 max-w-6xl items-center px-4 sm:px-8">
          <p className="text-sm font-semibold tracking-tight text-zinc-950">Учебный поставщик</p>
        </div>
      </header>

      <Suspense fallback={<p className="px-8 py-12 text-sm text-zinc-500">Загружаем заявку…</p>}>
        <OrderScreen searchParams={searchParams} />
      </Suspense>
    </>
  );
}
