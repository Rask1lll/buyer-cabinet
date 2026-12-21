import type { Payer } from "@/lib/order";

export function PayerDetails({ payer }: { payer: Payer }) {
  const fields = [
    { label: "ИНН", value: payer.inn },
    { label: "КПП", value: payer.kpp },
    { label: "Адрес", value: payer.address },
    { label: "Эл. почта", value: payer.email },
  ];

  return (
    <section
      aria-labelledby="payer-heading"
      className="rounded-xl border border-zinc-200 bg-white p-5"
    >
      <h2 id="payer-heading" className="text-[13px] font-medium text-zinc-500">
        Покупатель и плательщик
      </h2>
      <p className="mt-1 text-[15px] font-semibold text-zinc-900">{payer.name}</p>
      <dl className="mt-3 space-y-2 text-sm">
        {fields.map((field) => (
          <div key={field.label} className="grid grid-cols-[5.5rem_1fr] gap-2">
            <dt className="text-zinc-500">{field.label}</dt>
            <dd className="break-words text-zinc-900 tabular-nums">{field.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs leading-relaxed text-zinc-500">{payer.note}</p>
    </section>
  );
}
