const rubFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** 13178600 → «131 786 ₽». Копейки показываются, только если они есть. */
export function formatRub(kopecks: number): string {
  return rubFormatter.format(kopecks / 100);
}

/** «2-3 рабочих дня» → «2–3 рабочих дня»: типографское тире в диапазонах. */
export function formatRange(text: string): string {
  return text.replace(/(\d)\s*-\s*(\d)/g, "$1–$2");
}

/** Русское склонение: plural(9, ["позиция", "позиции", "позиций"]) → «позиций». */
export function plural(count: number, forms: readonly [string, string, string]): string {
  const mod100 = Math.abs(count) % 100;
  const mod10 = mod100 % 10;
  if (mod100 > 10 && mod100 < 20) return forms[2];
  if (mod10 === 1) return forms[0];
  if (mod10 >= 2 && mod10 <= 4) return forms[1];
  return forms[2];
}

export const POSITION_FORMS = ["позиция", "позиции", "позиций"] as const;
