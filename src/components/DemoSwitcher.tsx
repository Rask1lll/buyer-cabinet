import Link from "next/link";
import { STAGES, DEFAULT_STAGE, type StageId } from "@/lib/status";

/**
 * Переключатель демонстрационных состояний для проверяющего.
 * Состояние хранится в URL (?state=…), поэтому любой вариант можно открыть по ссылке.
 */
export function DemoSwitcher({ current }: { current: StageId }) {
  return (
    <div className="border-b border-dashed border-zinc-300 bg-zinc-100/70">
      <nav
        aria-label="Демонстрационные состояния заявки"
        className="mx-auto flex max-w-6xl items-start gap-3 px-4 py-2 sm:items-center sm:px-6"
      >
        <span className="shrink-0 pt-1.5 text-xs font-medium uppercase tracking-wide text-zinc-500 sm:pt-0">
          Демо
        </span>
        <ul className="flex flex-wrap gap-1">
          {STAGES.map((stage) => {
            const isActive = stage.id === current;
            return (
              <li key={stage.id}>
                <Link
                  href={stage.id === DEFAULT_STAGE ? "/" : `/?state=${stage.id}`}
                  scroll={false}
                  prefetch
                  aria-current={isActive ? "page" : undefined}
                  className={`block rounded-md px-2.5 py-1.5 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                    isActive
                      ? "bg-white font-medium text-zinc-900 shadow-sm ring-1 ring-zinc-200"
                      : "text-zinc-600 hover:bg-white/60 hover:text-zinc-900"
                  }`}
                >
                  {stage.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
