import type { Metadata } from "next";
import Link from "next/link";
import { DEFAULT_SCENARIO, scenarioHref } from "@/features/switch-scenario";

export const metadata: Metadata = { title: "Страница не найдена" };

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <p className="text-sm font-medium text-zinc-500 tabular-nums">404</p>
      <h1 className="text-xl font-semibold text-zinc-950">Страница не найдена</h1>
      <p className="text-sm text-zinc-500">Такого сценария или раздела нет.</p>
      <Link
        href={scenarioHref(DEFAULT_SCENARIO)}
        className="mt-2 rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
      >
        Открыть заявку
      </Link>
    </main>
  );
}
