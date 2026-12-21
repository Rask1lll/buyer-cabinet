import { describe, expect, it } from "vitest";
import { getStageProgress, getStageTitle, isStageId, STAGES } from "./stage";

const ids = STAGES.map((stage) => stage.id);

describe("этапы", () => {
  it("пять этапов в фиксированном порядке", () => {
    expect(ids).toEqual(["received", "matching", "invoiced", "assembly", "shipped"]);
  });

  it("isStageId принимает только известные этапы", () => {
    for (const id of ids) expect(isStageId(id)).toBe(true);
    expect(isStageId("bogus")).toBe(false);
    expect(isStageId("")).toBe(false);
  });

  it("getStageTitle", () => {
    expect(getStageTitle("shipped")).toBe("Отгружено");
  });

  it("getStageProgress: прошлые — done, текущий — current, будущие — upcoming", () => {
    expect(ids.map((id) => getStageProgress(id, "invoiced"))).toEqual([
      "done",
      "done",
      "current",
      "upcoming",
      "upcoming",
    ]);
    expect(getStageProgress("received", "received")).toBe("current");
  });

  it("getStageProgress: на последнем этапе все этапы пройдены", () => {
    expect(ids.map((id) => getStageProgress(id, "shipped"))).toEqual(Array(5).fill("done"));
  });
});
