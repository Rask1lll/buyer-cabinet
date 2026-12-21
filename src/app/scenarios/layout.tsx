import { AppHeader } from "@/components/AppHeader";
import { ScenarioSwitcher } from "@/components/ScenarioSwitcher";

/**
 * Общий layout пяти сценариев. Он не пересоздаётся при переходе между ними,
 * поэтому шапка и переключатель остаются на месте, меняется только содержимое страницы.
 */
export default function ScenariosLayout({ children }: LayoutProps<"/scenarios">) {
  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-3 pt-3 pb-6 sm:px-6 sm:pt-4">
        <div className="mb-3 flex justify-end">
          <ScenarioSwitcher />
        </div>
        {children}
        <p className="mt-4 px-1 text-xs text-zinc-400">
          Реквизиты и счёт учебные, не для реальных платежей.
        </p>
      </main>
    </>
  );
}
