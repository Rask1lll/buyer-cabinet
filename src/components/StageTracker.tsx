import { Check } from "lucide-react";
import { STAGES, getStageProgress, type StageId, type StageProgress } from "@/lib/status";

const PROGRESS_LABEL: Record<StageProgress, string> = {
  done: "пройден",
  current: "текущий этап",
  upcoming: "впереди",
};

function StepMarker({ progress }: { progress: StageProgress }) {
  if (progress === "done") {
    return (
      <span className="flex size-6 items-center justify-center rounded-full bg-emerald-600 text-white">
        <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
      </span>
    );
  }
  if (progress === "current") {
    return (
      <span className="flex size-6 items-center justify-center rounded-full bg-blue-600 ring-4 ring-blue-100">
        <span className="size-2 rounded-full bg-white" />
      </span>
    );
  }
  return (
    <span className="block size-6 rounded-full border-2 border-dashed border-zinc-300 bg-white" />
  );
}

/**
 * Вертикальный список на телефоне, горизонтальная шкала с md.
 * Соединительная линия окрашивается, если этап после неё уже достигнут.
 */
export function StageTracker({ current }: { current: StageId }) {
  return (
    <ol className="grid gap-0 md:grid-cols-5">
      {STAGES.map((stage, index) => {
        const progress = getStageProgress(stage.id, current);
        const isLast = index === STAGES.length - 1;
        const nextReached =
          !isLast && getStageProgress(STAGES[index + 1].id, current) !== "upcoming";

        return (
          <li
            key={stage.id}
            aria-current={progress === "current" ? "step" : undefined}
            className="relative flex gap-3 pb-5 last:pb-0 md:flex-col md:gap-2.5 md:pb-0 md:pr-3"
          >
            {!isLast && (
              <span
                aria-hidden="true"
                className={`absolute left-[11px] top-7 bottom-1 w-0.5 md:left-8 md:right-1 md:top-[11px] md:bottom-auto md:h-0.5 md:w-auto ${
                  nextReached ? "bg-emerald-600" : "bg-zinc-200"
                }`}
              />
            )}
            <span aria-hidden="true" className="relative shrink-0">
              <StepMarker progress={progress} />
            </span>
            <span className="min-w-0">
              <span
                className={`block text-sm leading-6 md:leading-5 ${
                  progress === "upcoming" ? "text-zinc-500" : "font-medium text-zinc-900"
                }`}
              >
                {stage.title}
              </span>
              <span className="sr-only">, {PROGRESS_LABEL[progress]}</span>
              {progress === "current" && (
                <span className="block text-[13px] leading-5 text-blue-700">{stage.hint}</span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
