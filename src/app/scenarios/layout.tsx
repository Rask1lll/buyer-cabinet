import { getOrder } from "@/entities/order/server";
import { ScenarioSwitcher } from "@/features/switch-scenario";
import { AppHeader } from "@/widgets/app-header";

/**
 * Общий layout пяти сценариев. Он не пересоздаётся при переходе между ними,
 * поэтому шапка и переключатель остаются на месте, меняется только содержимое страницы.
 */
export default async function ScenariosLayout({ children }: LayoutProps<"/scenarios">) {
  const { payer, supplier } = await getOrder();

  return (
    <>
      <AppHeader payer={payer} supplier={supplier} />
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
