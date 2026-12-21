import { Clock, ListChecks, Truck } from "lucide-react";
import {
  isMatched,
  positionsWord,
  type MatchedItem,
  type Order,
  type OrderItem,
  type OrderState,
} from "@/entities/order";
import { formatRange, formatRub } from "@/shared/lib/format";

/** Строка показывается с предложением поставщика, только если подбор уже виден покупателю. */
function getOffer(item: OrderItem, state: OrderState): MatchedItem | null {
  return state.offersVisible && isMatched(item) ? item : null;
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
    <span className="inline-flex items-center gap-1.5 text-amber-700">
      <Clock aria-hidden="true" className="size-3.5 shrink-0" />
      Подбираем у поставщиков
    </span>
  );
}

function Eta({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-zinc-500">
      <Truck aria-hidden="true" className="size-3.5 shrink-0" />
      <span className="sr-only">Отгрузка: </span>
      {formatRange(text)}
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

/** Заголовки закреплены при прокрутке; граница рисуется тенью, чтобы не исчезать у sticky-ячеек. */
const TH =
  "sticky top-0 z-10 bg-zinc-50 py-2.5 text-left text-xs font-medium text-zinc-500 shadow-[inset_0_-1px_0_var(--color-zinc-200)]";
const TD = "py-3 align-top";

export function PositionsList({ order, state }: { order: Order; state: OrderState }) {
  const rows = order.items.map((item) => ({ item, offer: getOffer(item, state) }));

  return (
    <section
      aria-labelledby="positions-heading"
      className="rounded-lg border border-zinc-200 bg-white shadow-[0_1px_2px_rgb(0_0_0/0.03)]"
    >
      <div className="flex items-center justify-between gap-4 border-b border-zinc-200 px-5 py-3 sm:px-6">
        <h2
          id="positions-heading"
          className="flex items-center gap-2 text-[15px] font-semibold text-zinc-950"
        >
          <ListChecks aria-hidden="true" className="size-4 text-zinc-400" />
          Позиции
          <span className="font-normal text-zinc-400 tabular-nums">{state.totalCount}</span>
        </h2>
        {state.offersVisible && (
          <p className="text-[13px] text-zinc-500 tabular-nums">
            подобрано {state.matchedCount}, в подборе {state.pendingCount}
          </p>
        )}
      </div>

      {/* Внутренняя прокрутка только на десктопе: видно ~6 строк. relative удерживает sr-only-элементы внутри. */}
      <div
        role="region"
        aria-label="Список позиций"
        tabIndex={0}
        className="focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900 relative lg:max-h-[25.5rem] lg:overflow-y-auto lg:overscroll-contain"
      >
        {/* Телефон и планшет: список */}
        <ul className="divide-y divide-zinc-100 lg:hidden">
          {rows.map(({ item, offer }) => (
            <li key={item.id} className="flex gap-3 px-5 py-3.5 sm:px-6">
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
                  {offer?.shippingEta && <Eta text={offer.shippingEta} />}
                  {!offer && state.offersVisible && <PendingLabel />}
                </p>
              </div>
            </li>
          ))}
        </ul>

        {/* Десктоп: таблица с раздельными колонками «запрошено» и «предложено» */}
        <table className="hidden w-full table-fixed text-sm lg:table">
          <caption className="sr-only">
            Позиции заявки: запрошенный товар, предложение поставщика со сроком отгрузки,
            количество, цена и сумма
          </caption>
          <thead>
            <tr>
              <th scope="col" className={`${TH} w-14 pl-6`}>
                №
              </th>
              <th scope="col" className={`${TH} ${state.offersVisible ? "w-[27%]" : ""} pr-6`}>
                {state.offersVisible ? "Запрошено" : "Позиция"}
              </th>
              {state.offersVisible && (
                <th scope="col" className={`${TH} pr-6`}>
                  Предложено поставщиком
                </th>
              )}
              <th
                scope="col"
                className={`${TH} w-20 pr-4 text-right ${state.offersVisible ? "" : "pr-6"}`}
              >
                Кол-во
              </th>
              {state.offersVisible && (
                <>
                  <th scope="col" className={`${TH} w-24 pr-4 text-right`}>
                    Цена
                  </th>
                  <th scope="col" className={`${TH} w-32 pr-6 text-right`}>
                    Сумма
                  </th>
                </>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {rows.map(({ item, offer }) => (
              <tr
                key={item.id}
                className={`transition-colors duration-150 hover:bg-zinc-50 ${
                  state.offersVisible && !offer ? "bg-amber-50/40" : ""
                }`}
              >
                <td className={`${TD} pl-6 text-[13px] text-zinc-400 tabular-nums`}>{item.id}</td>
                <td
                  className={`${TD} pr-6 text-pretty ${
                    state.offersVisible ? "text-zinc-500" : "font-medium text-zinc-950"
                  }`}
                >
                  {item.clientName}
                </td>
                {state.offersVisible && (
                  <td className={`${TD} pr-6`}>
                    {offer ? (
                      <>
                        <span className="block font-medium text-pretty text-zinc-950">
                          {offer.supplierName}
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-zinc-400">
                          <span>{offer.supplierSku}</span>
                          {offer.shippingEta && <Eta text={offer.shippingEta} />}
                        </span>
                      </>
                    ) : (
                      <PendingLabel />
                    )}
                  </td>
                )}
                <td
                  className={`${TD} text-right text-zinc-700 ${state.offersVisible ? "pr-4" : "pr-6"}`}
                >
                  <Quantity item={item} />
                </td>
                {state.offersVisible && (
                  <>
                    <td
                      className={`${TD} pr-4 text-right whitespace-nowrap text-zinc-600 tabular-nums`}
                    >
                      {offer ? formatRub(offer.unitPriceKopecks) : NO_VALUE}
                    </td>
                    <td
                      className={`${TD} pr-6 text-right font-medium whitespace-nowrap text-zinc-950 tabular-nums`}
                    >
                      {offer ? formatRub(offer.lineTotalKopecks) : NO_VALUE}
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Итог всегда виден: под окном прокрутки таблицы и прилипает к низу экрана, если таблица ниже. */}
      <div className="sticky bottom-0 z-10 flex items-baseline justify-between gap-4 rounded-b-lg border-t border-zinc-200 bg-white/95 px-5 py-3 backdrop-blur sm:px-6 lg:bg-zinc-50/95">
        {state.offersVisible ? (
          <>
            <p className="text-[13px] text-zinc-500">
              Итого за {state.matchedCount} из {state.totalCount} {positionsWord(state.totalCount)}
              {state.pendingCount > 0 && (
                <span className="hidden sm:inline">
                  {" "}
                  · {positionsWord(state.pendingCount)} в подборе не{" "}
                  {state.pendingCount === 1 ? "входит" : "входят"} в сумму
                </span>
              )}
            </p>
            <p
              key={state.stage}
              className="text-base font-semibold whitespace-nowrap text-zinc-950 tabular-nums motion-safe:animate-fade-in"
            >
              {formatRub(order.matchedTotalKopecks)}
            </p>
          </>
        ) : (
          <p className="text-[13px] text-zinc-500">Цены и сумма появятся после подбора товаров</p>
        )}
      </div>
    </section>
  );
}
