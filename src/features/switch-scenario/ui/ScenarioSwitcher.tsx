"use client";

import { FlaskConical, Loader2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useTransition } from "react";
import { isStageId, STAGES } from "@/entities/order";
import { scenarioHref } from "../model/routes";

/**
 * Переключатель сценариев для проверяющего. Живёт в общем layout, поэтому не пересоздаётся
 * при смене маршрута и показывает индикатор загрузки, пока открывается следующий сценарий.
 * Пунктирная рамка отделяет его от интерфейса покупателя.
 */
export function ScenarioSwitcher() {
  const router = useRouter();
  const params = useParams<{ scenario?: string }>();
  const current = params.scenario && isStageId(params.scenario) ? params.scenario : undefined;
  const [isPending, startTransition] = useTransition();

  function handleChange(value: string) {
    if (!isStageId(value)) return;
    startTransition(() => router.push(scenarioHref(value), { scroll: false }));
  }

  return (
    <div className="flex w-full items-center gap-2 rounded-lg border border-dashed border-blue-300 bg-blue-50/70 py-1.5 pr-1.5 pl-2.5 sm:gap-2.5 sm:pl-3 sm:w-auto">
      <FlaskConical aria-hidden="true" className="hidden size-4 shrink-0 text-blue-600 sm:block" />
      <label
        htmlFor="scenario"
        className="shrink-0 text-[13px] font-medium text-blue-950 sm:text-sm"
      >
        Сценарий проверки
      </label>
      <span className="relative min-w-0 flex-1 sm:flex-none">
        <select
          id="scenario"
          value={current ?? ""}
          onChange={(event) => handleChange(event.target.value)}
          aria-busy={isPending}
          className="h-8 w-full cursor-pointer rounded-md border border-blue-200 bg-white pr-7 pl-2 text-[13px] font-medium sm:pr-8 sm:pl-2.5 sm:text-sm text-zinc-900 transition-colors hover:border-blue-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 sm:w-56"
        >
          {STAGES.map((stage, index) => (
            <option key={stage.id} value={stage.id}>
              {index + 1}. {stage.title}
            </option>
          ))}
        </select>
        {isPending && (
          <Loader2
            aria-hidden="true"
            className="pointer-events-none absolute top-2 right-2 size-4 animate-spin bg-white text-blue-600"
          />
        )}
      </span>
    </div>
  );
}
