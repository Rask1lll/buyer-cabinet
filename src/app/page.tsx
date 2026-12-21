import { redirect } from "next/navigation";
import { DEFAULT_STAGE, scenarioHref } from "@/lib/stages";

/** Корень открывает сценарий, который соответствует учебным данным order.json. */
export default function Home() {
  redirect(scenarioHref(DEFAULT_STAGE));
}
