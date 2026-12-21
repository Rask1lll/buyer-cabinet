"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { DEFAULT_STAGE, STAGES, type StageId } from "@/lib/status";

/**
 * Переключатель сценариев для проверяющего — вне основного интерфейса,
 * в углу экрана. Состояние живёт в URL (?state=…), поэтому им можно делиться.
 */
export function DemoStateSelect({ current }: { current: StageId }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleChange(stage: StageId) {
    const href = stage === DEFAULT_STAGE ? "/" : `/?state=${stage}`;
    startTransition(() => router.replace(href, { scroll: false }));
  }

  return (
    <div className="fixed right-3 bottom-3 z-10 flex items-center gap-2 rounded-md border border-zinc-200 bg-white/90 py-1 pr-1 pl-2.5 text-xs text-zinc-500 shadow-sm backdrop-blur sm:right-5 sm:bottom-5">
      <label htmlFor="demo-state">Сценарий</label>
      <span className="relative">
        <select
          id="demo-state"
          value={current}
          onChange={(event) => handleChange(event.target.value as StageId)}
          className="h-7 cursor-pointer rounded border-0 bg-zinc-100 pr-7 pl-2 text-xs font-medium text-zinc-900 transition-colors hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-zinc-900"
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
            className="pointer-events-none absolute top-1.5 right-1.5 size-4 animate-spin bg-zinc-100 text-zinc-500"
          />
        )}
      </span>
    </div>
  );
}
