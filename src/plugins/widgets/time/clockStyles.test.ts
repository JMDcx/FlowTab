import {
  clockFormatter,
  clockParts,
  clockStyles,
  resolveStyle,
} from "./clockStyles";

const digital = {
  hour12: false,
  showMinutes: true,
  showSeconds: false,
  clockStyle: "tide" as const,
};
const early = new Date(2026, 11, 30, 3, 5, 8);

describe("digital clock faces", () => {
  it("offers exactly the five new designs, starting with Tide", () => {
    expect(clockStyles.map(({ id }) => id)).toEqual([
      "tide",
      "starlight",
      "flip",
      "matrix",
      "orbit",
    ]);
    for (const style of clockStyles)
      expect(resolveStyle(style.id)).toBe(style.id);
  });
  it("uses Tide for new, legacy and unknown settings", () => {
    for (const value of [undefined, "classic", "old-option"])
      expect(resolveStyle(value)).toBe("tide");
  });
  it("shows midnight in the 00–23 cycle in all five custom designs", () => {
    const midnight = new Date(2026, 11, 30, 0, 0, 9);
    for (const { id } of clockStyles) {
      const formatter = clockFormatter("en-US", {
        ...digital,
        clockStyle: id,
        showSeconds: true,
      });
      expect(clockParts(formatter, midnight).groups).toEqual([
        "00",
        "00",
        "09",
      ]);
    }
  });
  it("places a localized day period on the correct side and lets it be hidden", () => {
    const options = { ...digital, hour12: true };
    const zh = clockFormatter("zh-CN", options);
    const en = clockFormatter("en-US", options);
    expect(clockParts(zh, early)).toMatchObject({
      groups: ["3", "05"],
      periodFirst: true,
      period: "上午",
    });
    expect(clockParts(en, early)).toMatchObject({
      groups: ["3", "05"],
      periodFirst: false,
      period: "AM",
    });
    expect(clockParts(zh, early, false).text).toBe("3:05");
    expect(clockParts(en, early, false).period).toBeUndefined();
  });
  it("supports hidden minutes and supplies renderable digits for the dot matrix", () => {
    const clock = clockFormatter("ar-EG", {
      ...digital,
      clockStyle: "matrix",
      showMinutes: false,
    });
    expect(clockParts(clock, early).groups).toEqual(["03"]);
    expect(
      clockParts(
        clockFormatter("en-GB", {
          ...digital,
          showMinutes: false,
          showSeconds: true,
        }),
        early,
      ).groups,
    ).toEqual(["03", "08"]);
  });
});
