"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { DEFAULT_STAGE, STAGES, type StageId } from "@/lib/status";

/**
 * Переключатель сценариев для проверяющего — в подвале страницы, вне интерфейса покупателя,
 * чтобы ничего не перекрывать.
 * Состояние живёт в URL (?state=…), поэтому им можно делиться.
 */
export function DemoStateSelect({ current }: { current: StageId }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleChange(stage: StageId) {
    const href = stage === DEFAULT_STAGE ? "/" : `/?state=${stage}`;
    startTransition(() => router.replace(href, { scroll: false }));
  }

  return (
    <div className="flex items-center gap-2 text-xs text-zinc-500">
      <label htmlFor="demo-state">Сценарий</label>
      <span className="relative">
        <select
          id="demo-state"
          value={current}
          onChange={(event) => handleChange(event.target.value as StageId)}
          className="h-7 cursor-pointer rounded border border-zinc-300 bg-white pr-7 pl-2 text-xs font-medium text-zinc-900 transition-colors hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-zinc-900"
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
            className="pointer-events-none absolute top-1.5 right-1.5 size-4 animate-spin bg-white text-zinc-500"
          />
        )}
      </span>
    </div>
  );
}
