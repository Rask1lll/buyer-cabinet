import { order, supplier } from "@/lib/order";

const LEGAL_FORMS = new Set(["ООО", "АО", "ПАО", "ЗАО", "ИП"]);

/** «ООО Учебный покупатель» → «УП»: инициалы без организационно-правовой формы. */
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter((word) => word && !LEGAL_FORMS.has(word))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

/** Глобальная шапка платформы: компания, раздел и профиль покупателя. Без навигации-заглушек. */
export function AppHeader() {
  const { payer } = order;

  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-3 sm:px-6">
        <p className="flex min-w-0 items-center gap-3">
          <span className="truncate text-[15px] font-semibold tracking-tight text-zinc-950">
            {supplier.brand}
          </span>
          <span aria-hidden="true" className="h-4 w-px shrink-0 bg-zinc-300" />
          <span className="shrink-0 text-sm text-zinc-500">Личный кабинет</span>
        </p>

        <div className="flex min-w-0 items-center gap-3">
          <div className="hidden min-w-0 text-right leading-tight sm:block">
            <p className="truncate text-sm font-medium text-zinc-900">{payer.name}</p>
            <p className="truncate text-xs text-zinc-500">{payer.email}</p>
          </div>
          <span
            role="img"
            aria-label={`Профиль: ${payer.name}`}
            title={payer.name}
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[11px] font-semibold tracking-wide text-white"
          >
            {initials(payer.name)}
          </span>
        </div>
      </div>
    </header>
  );
}
