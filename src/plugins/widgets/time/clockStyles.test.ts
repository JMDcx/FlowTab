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
  it("keeps the classic design for previous and unknown settings", () => {
    expect(resolveStyle(undefined)).toBe("classic");
    expect(resolveStyle("old-option")).toBe("classic");
    for (const style of clockStyles)
      expect(resolveStyle(style.id)).toBe(style.id);
  });
  it("preserves classic formatting in the selected locale", () => {
    const options = {
      ...digital,
      clockStyle: "classic" as const,
      hour12: true,
    };
    const native = Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "numeric",
      hourCycle: "h12",
    });
    expect(clockFormatter("en-US", options).format(early)).toBe(
      native.format(early),
    );
  });
  it("shows midnight in the 00–23 cycle in all five custom designs", () => {
    const midnight = new Date(2026, 11, 30, 0, 0, 9);
    for (const { id } of clockStyles.slice(1)) {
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
