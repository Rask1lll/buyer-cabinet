import { Building2 } from "lucide-react";
import type { Payer } from "@/lib/order";

export function PayerDetails({ payer }: { payer: Payer }) {
  const fields = [
    { label: "Организация", value: payer.name },
    { label: "ИНН / КПП", value: `${payer.inn} / ${payer.kpp}` },
    { label: "Адрес", value: payer.address },
    { label: "Эл. почта", value: payer.email },
  ];

  return (
    <section aria-labelledby="payer-heading" className="border-t border-zinc-200 pt-6">
      <h2
        id="payer-heading"
        className="flex items-center gap-2 text-base font-semibold text-zinc-950"
      >
        <Building2 aria-hidden="true" className="size-4 text-zinc-400" />
        Покупатель и плательщик
      </h2>
      <dl className="mt-4 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        {fields.map((field) => (
          <div key={field.label}>
            <dt className="text-[13px] text-zinc-500">{field.label}</dt>
            <dd className="mt-0.5 break-words text-zinc-900 tabular-nums">{field.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
