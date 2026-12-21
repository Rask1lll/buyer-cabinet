import { Check } from "lucide-react";
import { STAGES, getStageProgress, type StageId, type StageProgress } from "@/lib/status";

const PROGRESS_LABEL: Record<StageProgress, string> = {
  done: "пройден",
  current: "текущий этап",
  upcoming: "впереди",
};

const BAR_COLOR: Record<StageProgress, string> = {
  done: "bg-zinc-900",
  current: "bg-blue-600",
  upcoming: "bg-zinc-200",
};

const LABEL_COLOR: Record<StageProgress, string> = {
  done: "text-zinc-600",
  current: "font-medium text-zinc-950",
  upcoming: "text-zinc-400",
};

/**
 * Пять сегментов шкалы. Компонент не пересоздаётся при смене состояния,
 * поэтому цвета сегментов и подписей меняются плавно (CSS transition).
 */
export function StageTracker({ current }: { current: StageId }) {
  const currentIndex = STAGES.findIndex((stage) => stage.id === current);

  return (
    <div>
      <h2 className="sr-only">Этапы обработки заявки</h2>
      <p aria-hidden="true" className="mb-2 text-[13px] text-zinc-500 sm:hidden">
        Этап {currentIndex + 1} из {STAGES.length}:{" "}
        <span className="text-zinc-900">{STAGES[currentIndex].title}</span>
      </p>
      <ol className="grid grid-cols-5 gap-1.5">
        {STAGES.map((stage) => {
          const progress = getStageProgress(stage.id, current);
          return (
            <li key={stage.id} aria-current={progress === "current" ? "step" : undefined}>
              <span
                aria-hidden="true"
                className={`block h-1 rounded-full transition-colors duration-500 ease-out ${BAR_COLOR[progress]}`}
              />
              <span
                className={`sr-only mt-2.5 flex items-center gap-1 text-[13px] transition-colors duration-500 sm:not-sr-only ${LABEL_COLOR[progress]}`}
              >
                {progress === "done" && (
                  <Check aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.5} />
                )}
                <span className="truncate">{stage.title}</span>
                <span className="sr-only">, {PROGRESS_LABEL[progress]}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
