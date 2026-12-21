import { NextResponse, type NextRequest } from "next/server";
import { isStageId } from "@/entities/order";

/**
 * Неизвестный сценарий — честный 404 до начала рендера.
 * Без этой проверки Next с Cache Components сначала отдаёт статический каркас layout,
 * и notFound() в странице срабатывает уже после отправки статуса 200.
 */
export function proxy(request: NextRequest) {
  const scenario = request.nextUrl.pathname.split("/")[2] ?? "";
  if (isStageId(scenario)) return NextResponse.next();
  // Несуществующий путь: Next отвечает своей страницей 404 со статусом 404.
  return NextResponse.rewrite(new URL("/_scenario-not-found", request.url));
}

export const config = {
  matcher: "/scenarios/:scenario",
};
