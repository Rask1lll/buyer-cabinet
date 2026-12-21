import {
  Check,
  Inbox,
  PackageOpen,
  PackageSearch,
  ReceiptText,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { getStageProgress, STAGES, type StageId, type StageProgress } from "../model/stage";

const STAGE_ICON: Record<StageId, LucideIcon> = {
  received: Inbox,
  matching: PackageSearch,
  invoiced: ReceiptText,
  assembly: PackageOpen,
  shipped: Truck,
};

const PROGRESS_LABEL: Record<StageProgress, string> = {
  done: "завершён",
  current: "текущий этап",
  upcoming: "впереди",
};

const MARKER: Record<StageProgress, string> = {
  done: "border-emerald-600 bg-emerald-600 text-white",
  current: "border-blue-600 bg-blue-50 text-blue-700 shadow-[0_0_0_4px_rgb(37_99_235/0.12)]",
  upcoming: "border-zinc-300 bg-white text-zinc-400",
};

const LABEL: Record<StageProgress, string> = {
  done: "text-zinc-600",
  current: "font-semibold text-zinc-950",
  upcoming: "text-zinc-400",
};

/**
 * Индикатор пяти этапов. При открытии сценария маркеры плавно появляются,
 * а линии пройденного пути последовательно заполняются слева направо.
 */
export function StageTracker({ current }: { current: StageId }) {
  const currentIndex = STAGES.findIndex((stage) => stage.id === current);

  return (
    <>
      <p aria-hidden="true" className="mb-3 text-xs text-zinc-500 sm:hidden">
        Этап {currentIndex + 1} из {STAGES.length}:{" "}
        <span className="font-medium text-zinc-900">{STAGES[currentIndex].title}</span>
      </p>
      <ol className="grid grid-cols-5">
        {STAGES.map((stage, index) => {
          const progress = getStageProgress(stage.id, current);
          const Icon = progress === "done" ? Check : STAGE_ICON[stage.id];
          const isLast = index === STAGES.length - 1;
          // Линия к следующему этапу зелёная, если следующий этап уже достигнут.
          const lineDone =
            !isLast && getStageProgress(STAGES[index + 1].id, current) !== "upcoming";

          return (
            <li
              key={stage.id}
              aria-current={stage.id === current ? "step" : undefined}
              className="relative flex flex-col items-center"
            >
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="absolute top-[15px] right-[calc(-50%+1.375rem)] left-[calc(50%+1.375rem)] h-0.5 overflow-hidden rounded-full bg-zinc-200"
                >
                  {lineDone && (
                    <span
                      className="block h-full origin-left bg-emerald-600 motion-safe:animate-grow-x"
                      style={{ animationDelay: `${index * 90}ms` }}
                    />
                  )}
                </span>
              )}
              <span
                aria-hidden="true"
                className={`flex size-8 items-center justify-center rounded-full border-2 transition-[background-color,border-color,color,box-shadow] duration-500 ${MARKER[progress]}`}
              >
                <Icon
                  key={progress}
                  className="size-4 motion-safe:animate-fade-in"
                  strokeWidth={progress === "done" ? 3 : 2}
                />
              </span>
              <span
                className={`sr-only mt-2 px-1 text-center text-xs leading-tight transition-colors duration-500 sm:not-sr-only ${LABEL[progress]}`}
              >
                {stage.title}
                <span className="sr-only">, {PROGRESS_LABEL[progress]}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
