export const clockStyles = [
  { id: "classic", zh: "经典", en: "Classic" },
  { id: "tide", zh: "潮汐", en: "Tide" },
  { id: "starlight", zh: "星芒", en: "Starlight" },
  { id: "flip", zh: "翻页", en: "Flip" },
  { id: "matrix", zh: "点阵", en: "Matrix" },
  { id: "orbit", zh: "轨道", en: "Orbit" },
] as const;

export type ClockStyle = (typeof clockStyles)[number]["id"];

export function resolveStyle(value: unknown): ClockStyle {
  return clockStyles.find(({ id }) => id === value)?.id ?? "classic";
}

export type DigitalOptions = {
  hour12: boolean;
  showMinutes: boolean;
  showSeconds: boolean;
  showDayPeriod?: boolean;
  clockStyle?: ClockStyle;
};

export function clockFormatter(
  locale: string,
  { hour12, showMinutes, showSeconds, clockStyle }: DigitalOptions,
) {
  const classic = resolveStyle(clockStyle) === "classic";
  return Intl.DateTimeFormat(locale, {
    hour: classic || hour12 ? "numeric" : "2-digit",
    hourCycle: hour12 ? "h12" : "h23",
    minute: showMinutes ? "numeric" : undefined,
    second: showSeconds ? "numeric" : undefined,
    // The custom glyphs and the dot grid are Latin digits. Keep the native
    // locale for labels, including the position of the day period.
    numberingSystem: classic ? undefined : "latn",
  });
}

export function clockParts(
  formatter: Intl.DateTimeFormat,
  time: Date,
  showDayPeriod = true,
) {
  const parts = formatter
    .formatToParts(time)
    .filter((part) => showDayPeriod || part.type !== "dayPeriod");
  const period = parts.find((part) => part.type === "dayPeriod");
  // Some locales return seconds first when minutes are disabled.
  const hour = parts.find((p) => p.type === "hour")!;
  const minute = parts.find((p) => p.type === "minute");
  const second = parts.find((p) => p.type === "second");
  return {
    text: parts
      .map((p) => p.value)
      .join("")
      .trim(),
    groups: [
      hour.value,
      ...(minute ? [minute.value.padStart(2, "0")] : []),
      ...(second ? [second.value.padStart(2, "0")] : []),
    ],
    period: period?.value,
    periodFirst: !!period && parts.indexOf(period) < parts.indexOf(hour),
  };
}
