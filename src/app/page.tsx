import { Suspense } from "react";
import { OrderScreen } from "@/components/OrderScreen";

export default function OrderPage({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<p className="px-8 py-12 text-sm text-zinc-500">Загружаем заявку…</p>}>
      <OrderScreen searchParams={searchParams} />
    </Suspense>
  );
}
