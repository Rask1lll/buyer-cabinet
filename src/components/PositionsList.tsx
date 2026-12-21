import { Clock, CornerDownRight, Truck } from "lucide-react";
import { formatRange, formatRub, plural, POSITION_FORMS } from "@/lib/format";
import { isMatched, type MatchedItem, type Order, type OrderItem } from "@/lib/order";
import type { OrderView } from "@/lib/status";

/** Строка показывается с предложением поставщика, только если подбор уже виден покупателю. */
function getOffer(item: OrderItem, view: OrderView): MatchedItem | null {
  return view.showOffers && isMatched(item) ? item : null;
}

function pendingLabel(view: OrderView): string {
  return view.showOffers ? "Подбираем товар у поставщиков" : "Ожидает подбора";
}

function Quantity({ item }: { item: OrderItem }) {
  return (
    <span className="whitespace-nowrap tabular-nums">
      {item.quantity} {item.unit}
    </span>
  );
}

/** Связка «что просили → что предлагаем». Длинные названия переносятся, а не обрезаются. */
function ItemNames({
  item,
  offer,
  view,
}: {
  item: OrderItem;
  offer: MatchedItem | null;
  view: OrderView;
}) {
  if (!offer) {
    return (
      <>
        <p className="text-[15px] font-medium leading-snug text-zinc-900 text-pretty">
          {item.clientName}
        </p>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-zinc-500">
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden="true" className="size-3.5" />
            {pendingLabel(view)}
          </span>
          {view.showOffers && (
            <span className="rounded bg-zinc-200/70 px-1.5 py-px text-xs text-zinc-600">
              не входит в итог
            </span>
          )}
        </p>
      </>
    );
  }

  return (
    <>
      <p className="text-[13px] leading-snug text-zinc-500 text-pretty">
        <span className="sr-only">В вашей заявке: </span>
        {item.clientName}
      </p>
      <p className="mt-1 flex gap-1.5 text-[15px] font-medium leading-snug text-zinc-900">
        <CornerDownRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-zinc-400" />
        <span className="text-pretty">
          <span className="sr-only">Предложено: </span>
          {offer.supplierName}
        </span>
      </p>
      <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 pl-5.5 text-xs text-zinc-500">
        <span>Арт. {offer.supplierSku}</span>
        {offer.shippingEta && (
          <span className="inline-flex items-center gap-1">
            <Truck aria-hidden="true" className="size-3.5" />
            <span className="sr-only">Срок отгрузки: </span>
            {formatRange(offer.shippingEta)}
          </span>
        )}
      </p>
    </>
  );
}

export function PositionsList({ order, view }: { order: Order; view: OrderView }) {
  const rows = order.items.map((item) => ({ item, offer: getOffer(item, view) }));

  return (
    <section
      aria-labelledby="positions-heading"
      className="rounded-xl border border-zinc-200 bg-white"
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-zinc-100 px-5 py-4 sm:px-6">
        <h2 id="positions-heading" className="text-base font-semibold text-zinc-900">
          Позиции заявки
        </h2>
        <p className="text-[13px] text-zinc-500">
          {view.showOffers
            ? `Подобрано ${view.matchedCount} из ${view.totalCount}`
            : `${view.totalCount} ${plural(view.totalCount, POSITION_FORMS)}`}
        </p>
      </header>

      {/* Телефон: карточки */}
      <ul className="divide-y divide-zinc-100 md:hidden">
        {rows.map(({ item, offer }) => (
          <li key={item.id} className="flex gap-3 px-5 py-4">
            <span className="w-5 shrink-0 pt-0.5 text-[13px] text-zinc-400 tabular-nums">
              {item.id}
            </span>
            <div className="min-w-0 flex-1">
              <ItemNames item={item} offer={offer} view={view} />
              <div className="mt-3 flex items-baseline justify-between gap-3 text-sm">
                <span className="text-zinc-600">
                  <Quantity item={item} />
                  {offer && (
                    <span className="tabular-nums"> × {formatRub(offer.unitPriceKopecks)}</span>
                  )}
                </span>
                {offer ? (
                  <span className="font-semibold text-zinc-900 tabular-nums">
                    {formatRub(offer.lineTotalKopecks)}
                  </span>
                ) : (
                  view.showOffers && (
                    <span className="text-[13px] text-zinc-500">цена после подбора</span>
                  )
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Планшет и десктоп: таблица */}
      <table className="hidden w-full table-fixed text-sm md:table">
        <caption className="sr-only">
          Позиции заявки: что запрошено, что предложено, количество, цена и сумма
        </caption>
        <thead>
          <tr className="text-left text-[13px] text-zinc-500">
            <th scope="col" className="w-12 py-3 pl-6 pr-2 font-normal">
              №
            </th>
            <th scope="col" className="py-3 pr-4 font-normal">
              {view.showOffers ? (
                <>
                  Запрошено <span aria-hidden="true">→</span> предложено
                </>
              ) : (
                "Позиция"
              )}
            </th>
            <th scope="col" className="w-20 py-3 pr-4 text-right font-normal">
              Кол-во
            </th>
            {view.showOffers && (
              <>
                <th scope="col" className="w-24 py-3 pr-4 text-right font-normal">
                  Цена
                </th>
                <th scope="col" className="w-32 py-3 pr-6 text-right font-normal">
                  Сумма
                </th>
              </>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 border-t border-zinc-100">
          {rows.map(({ item, offer }) => (
            <tr
              key={item.id}
              className={`align-top ${view.showOffers && !offer ? "bg-zinc-50/60" : ""}`}
            >
              <td className="py-4 pl-6 pr-2 text-[13px] text-zinc-400 tabular-nums">{item.id}</td>
              <td className="py-4 pr-4">
                <ItemNames item={item} offer={offer} view={view} />
              </td>
              <td className={`py-4 text-right text-zinc-700 ${view.showOffers ? "pr-4" : "pr-6"}`}>
                <Quantity item={item} />
              </td>
              {offer ? (
                <>
                  <td className="whitespace-nowrap py-4 pr-4 text-right text-zinc-700 tabular-nums">
                    {formatRub(offer.unitPriceKopecks)}
                  </td>
                  <td className="whitespace-nowrap py-4 pr-6 text-right font-semibold text-zinc-900 tabular-nums">
                    {formatRub(offer.lineTotalKopecks)}
                  </td>
                </>
              ) : (
                view.showOffers && (
                  <td
                    colSpan={2}
                    className="whitespace-nowrap py-4 pr-6 text-right text-[13px] text-zinc-500"
                  >
                    Цена после подбора
                  </td>
                )
              )}
            </tr>
          ))}
        </tbody>
        {view.showOffers && (
          <tfoot className="border-t border-zinc-200">
            <tr>
              <th
                scope="row"
                colSpan={4}
                className="py-4 pl-6 pr-4 text-right font-normal text-zinc-600"
              >
                {view.totalLabel} за {view.matchedCount} {plural(view.matchedCount, POSITION_FORMS)}
              </th>
              <td className="whitespace-nowrap py-4 pr-6 text-right text-base font-semibold text-zinc-900 tabular-nums">
                {formatRub(order.matchedTotalKopecks)}
              </td>
            </tr>
          </tfoot>
        )}
      </table>

      {view.showOffers && (
        <p className="flex items-baseline justify-between gap-3 border-t border-zinc-200 px-5 py-4 text-sm md:hidden">
          <span className="text-zinc-600">
            {view.totalLabel} за {view.matchedCount} {plural(view.matchedCount, POSITION_FORMS)}
          </span>
          <span className="text-base font-semibold text-zinc-900 tabular-nums">
            {formatRub(order.matchedTotalKopecks)}
          </span>
        </p>
      )}
    </section>
  );
}
