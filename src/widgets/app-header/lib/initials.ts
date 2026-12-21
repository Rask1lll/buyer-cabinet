const LEGAL_FORMS = new Set(["ООО", "АО", "ПАО", "ЗАО", "ИП"]);

/** «ООО Учебный покупатель» → «УП»: инициалы без организационно-правовой формы. */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter((word) => word && !LEGAL_FORMS.has(word))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}
