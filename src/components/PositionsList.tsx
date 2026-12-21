import { Clock, Truck } from "lucide-react";
import { formatRange, formatRub, plural, POSITION_FORMS } from "@/lib/format";
import { isMatched, type MatchedItem, type Order, type OrderItem } from "@/lib/order";
import type { OrderView } from "@/lib/status";

/** Строка показывается с предложением поставщика, только если подбор уже виден покупателю. */
function getOffer(item: OrderItem, view: OrderView): MatchedItem | null {
  return view.showOffers && isMatched(item) ? item : null;
}

function Quantity({ item }: { item: OrderItem }) {
  return (
    <span className="whitespace-nowrap tabular-nums">
      {item.quantity} {item.unit}
    </span>
  );
}

/** Позиция без предложения. До начала подбора не показывается: статус и так сказан наверху. */
function PendingLabel() {
  return (
    <span className="inline-flex items-center gap-1.5 text-zinc-500">
      <Clock aria-hidden="true" className="size-3.5 shrink-0" />
      Подбираем у поставщиков
    </span>
  );
}

const NO_VALUE = (
  <>
    <span aria-hidden="true" className="text-zinc-300">
      —
    </span>
    <span className="sr-only">нет</span>
  </>
);

const TH = "py-2.5 text-left text-xs font-normal text-zinc-500";
const TD = "py-3 align-top";

export function PositionsList({ order, view }: { order: Order; view: OrderView }) {
  const rows = order.items.map((item) => ({ item, offer: getOffer(item, view) }));

  return (
    <section aria-labelledby="positions-heading">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="positions-heading" className="text-base font-semibold text-zinc-950">
          Позиции
        </h2>
        <p className="text-[13px] text-zinc-500 tabular-nums">
          {view.showOffers
            ? `подобрано ${view.matchedCount} из ${view.totalCount}`
            : `${view.totalCount} ${plural(view.totalCount, POSITION_FORMS)}`}
        </p>
      </div>

      {/* Телефон и планшет: строки-списки */}
      <ul className="mt-3 border-t border-zinc-200 lg:hidden">
        {rows.map(({ item, offer }) => (
          <li key={item.id} className="flex gap-3 border-b border-zinc-100 py-3.5">
            <span className="w-5 shrink-0 text-[13px] leading-5 text-zinc-400 tabular-nums">
              {item.id}
            </span>
            <div className="min-w-0 flex-1 text-sm">
              <div className="flex items-start justify-between gap-4">
                <p className="leading-5 font-medium text-pretty text-zinc-950">
                  {offer ? offer.supplierName : item.clientName}
                </p>
                {offer && (
                  <p className="leading-5 font-semibold whitespace-nowrap text-zinc-950 tabular-nums">
                    {formatRub(offer.lineTotalKopecks)}
                  </p>
                )}
              </div>
              {offer && (
                <p className="mt-1 text-[13px] leading-snug text-pretty text-zinc-500">
                  Запрошено: {item.clientName}
                </p>
              )}
              <p className="mt-1.5 flex flex-col items-start gap-1 text-[13px] text-zinc-600">
                <span className="tabular-nums">
                  <Quantity item={item} />
                  {offer && <> × {formatRub(offer.unitPriceKopecks)}</>}
                </span>
                {offer?.shippingEta && (
                  <span className="inline-flex items-center gap-1.5 text-zinc-500">
                    <Truck aria-hidden="true" className="size-3.5 shrink-0" />
                    {formatRange(offer.shippingEta)}
                  </span>
                )}
                {!offer && view.showOffers && <PendingLabel />}
              </p>
            </div>
          </li>
        ))}
      </ul>

      {/* Десктоп: таблица с раздельными колонками «запрошено» и «предложено» */}
      <table className="mt-3 hidden w-full table-fixed border-t border-zinc-200 text-sm lg:table">
        <caption className="sr-only">
          Позиции заявки: запрошенный товар, предложение поставщика со сроком отгрузки, количество,
          цена и сумма
        </caption>
        <thead className="border-b border-zinc-200">
          <tr>
            <th scope="col" className={`${TH} w-10`}>
              №
            </th>
            <th scope="col" className={`${TH} ${view.showOffers ? "w-[27%]" : ""} pr-6`}>
              {view.showOffers ? "Запрошено" : "Позиция"}
            </th>
            {view.showOffers && (
              <>
                <th scope="col" className={`${TH} pr-6`}>
                  Предложено поставщиком
                </th>
              </>
            )}
            <th scope="col" className={`${TH} w-20 pr-4 text-right`}>
              Кол-во
            </th>
            {view.showOffers && (
              <>
                <th scope="col" className={`${TH} w-24 pr-4 text-right`}>
                  Цена
                </th>
                <th scope="col" className={`${TH} w-28 text-right`}>
                  Сумма
                </th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ item, offer }) => (
            <tr
              key={item.id}
              className="border-b border-zinc-100 transition-colors duration-150 hover:bg-zinc-50"
            >
              <td className={`${TD} text-[13px] text-zinc-400 tabular-nums`}>{item.id}</td>
              <td
                className={`${TD} pr-6 text-pretty ${view.showOffers ? "text-zinc-500" : "font-medium text-zinc-950"}`}
              >
                {item.clientName}
              </td>
              {view.showOffers && (
                <>
                  <td className={`${TD} pr-6`}>
                    {offer ? (
                      <>
                        <span className="block font-medium text-pretty text-zinc-950">
                          {offer.supplierName}
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-zinc-400">
                          <span>{offer.supplierSku}</span>
                          {offer.shippingEta && (
                            <span className="inline-flex items-center gap-1 text-zinc-500">
                              <Truck aria-hidden="true" className="size-3.5 shrink-0" />
                              <span className="sr-only">Отгрузка: </span>
                              {formatRange(offer.shippingEta)}
                            </span>
                          )}
                        </span>
                      </>
                    ) : (
                      <PendingLabel />
                    )}
                  </td>
                </>
              )}
              <td className={`${TD} pr-4 text-right text-zinc-700`}>
                <Quantity item={item} />
              </td>
              {view.showOffers && (
                <>
                  <td
                    className={`${TD} pr-4 text-right whitespace-nowrap text-zinc-600 tabular-nums`}
                  >
                    {offer ? formatRub(offer.unitPriceKopecks) : NO_VALUE}
                  </td>
                  <td
                    className={`${TD} text-right font-medium whitespace-nowrap text-zinc-950 tabular-nums`}
                  >
                    {offer ? formatRub(offer.lineTotalKopecks) : NO_VALUE}
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
