import { redirect } from "next/navigation";
import { DEFAULT_SCENARIO, scenarioHref } from "@/features/switch-scenario";

/** Корень открывает сценарий, который соответствует учебным данным. */
export default function Home() {
  redirect(scenarioHref(DEFAULT_SCENARIO));
}
