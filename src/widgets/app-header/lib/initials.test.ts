import { describe, expect, it } from "vitest";
import { initials } from "./initials";

describe("initials", () => {
  it("пропускает организационно-правовую форму", () => {
    expect(initials("ООО Учебный покупатель")).toBe("УП");
    expect(initials("ИП Иванов")).toBe("И");
  });

  it("берёт не больше двух слов", () => {
    expect(initials("АО Северная торговая компания")).toBe("СТ");
  });
});
