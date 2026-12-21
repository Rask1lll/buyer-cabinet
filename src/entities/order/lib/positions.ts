import { plural } from "@/shared/lib/format";

const POSITION_FORMS = ["позиция", "позиции", "позиций"] as const;

/** 1 → «позиция», 9 → «позиций». */
export function positionsWord(count: number): string {
  return plural(count, POSITION_FORMS);
}
