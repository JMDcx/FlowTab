import React, { memo, useLayoutEffect, useMemo, useRef } from "react";
import {
  ClockStyle,
  DigitalOptions,
  clockFormatter,
  clockParts,
  resolveStyle,
} from "./clockStyles";
import "./ClockFace.sass";

// Each number has seven rows. Each bit represents one lamp in a five-column row.
const lamps = [
  [14, 17, 17, 17, 17, 17, 14],
  [4, 12, 4, 4, 4, 4, 14],
  [14, 17, 1, 2, 4, 8, 31],
  [30, 1, 1, 14, 1, 1, 30],
  [2, 6, 10, 18, 31, 2, 2],
  [31, 16, 16, 30, 1, 1, 30],
  [14, 16, 16, 30, 17, 17, 14],
  [31, 1, 2, 4, 8, 8, 8],
  [14, 17, 17, 14, 17, 17, 14],
  [14, 17, 17, 15, 1, 1, 14],
].map((rows) =>
  rows.map((bits, y) =>
    [16, 8, 4, 2, 1]
      .map((mask, x) => (bits & mask ? `M${x + 0.5} ${y + 0.5}h.001` : ""))
      .join(""),
  ),
);

const MatrixDigit = ({ value }: { value: string }) => (
  <svg
    viewBox="0 0 5 7"
    fill="none"
    stroke="currentColor"
    strokeWidth=".78"
    strokeLinecap="round"
  >
    {lamps[Number(value)].map((row, i) => (
      <path key={i} d={row} style={{ animationDelay: i * 22 + "ms" }} />
    ))}
  </svg>
);

type Face = Exclude<ClockStyle, "classic">;
const Digit = memo(function Digit({
  value,
  face,
}: {
  value: string;
  face: Face;
}) {
  const previous = useRef(value);
  const old = previous.current;
  useLayoutEffect(() => {
    previous.current = value;
  }, [value]);

  // Only a changed digit remounts. Other columns keep their place and never
  // replay a transition when the shared seconds ticker updates.
  return (
    <span className="ClockDigit">
      <span
        className={old === value ? "ClockGlyph" : "ClockGlyph changing"}
        key={value}
      >
        {face === "matrix" ? (
          <MatrixDigit value={value} />
        ) : face === "flip" ? (
          <>
            <span className="flap top">
              <span>{value}</span>
            </span>
            <span className="flap bottom">
              <span>{old}</span>
            </span>
            {old !== value && (
              <span className="flap top closing">
                <span>{old}</span>
              </span>
            )}
            {old !== value && (
              <span className="flap bottom opening">
                <span>{value}</span>
              </span>
            )}
          </>
        ) : (
          <>
            {old !== value && <span className="leaving">{old}</span>}
            <span className="entering">{value}</span>
          </>
        )}
      </span>
    </span>
  );
});

const Dial = ({ second }: { second: number }) => (
  <svg className="ClockDial" viewBox="0 0 40 40" fill="none">
    <circle
      cx="20"
      cy="20"
      r="18.6"
      stroke="currentColor"
      strokeWidth="1.2"
      opacity=".58"
    />
    {Array.from({ length: 12 }, (_, i) => (
      <path
        key={i}
        d={i % 3 === 0 ? "M20 1v5" : "M20 1v3"}
        stroke="currentColor"
        strokeWidth={i % 3 === 0 ? 2 : 1.2}
        transform={`rotate(${30 * i} 20 20)`}
      />
    ))}
    <g transform={`rotate(${second * 6} 20 20)`}>
      <path
        d="M20 25V4"
        stroke="var(--hand)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20" r="2.4" fill="currentColor" />
    </g>
  </svg>
);

const Separator = ({ face, second }: { face: Face; second?: number }) => {
  if (face === "orbit" && second !== undefined) return <Dial second={second} />;
  if (face === "starlight")
    return (
      <svg className="ClockStars" viewBox="0 0 24 58" fill="currentColor">
        <path d="M12 0C13 10 14 12 24 14C14 16 13 18 12 28C11 18 10 16 0 14C10 12 11 10 12 0Z" />
        <path d="M12 36C13 44 14 46 21 47C14 48 13 50 12 58C11 50 10 48 3 47C10 46 11 44 12 36Z" />
      </svg>
    );
  return <span className="ClockColon" />;
};

type Props = DigitalOptions & { time: Date; locale: string };

export default function ClockFace({
  time,
  locale,
  clockStyle,
  hour12,
  showMinutes,
  showSeconds,
  showDayPeriod,
}: Props) {
  const face = resolveStyle(clockStyle);
  const formatter = useMemo(
    () =>
      clockFormatter(locale, {
        hour12,
        showMinutes,
        showSeconds,
        clockStyle: face,
      }),
    [locale, hour12, showMinutes, showSeconds, face],
  );
  const { text, groups, period, periodFirst } = clockParts(
    formatter,
    time,
    showDayPeriod,
  );
  if (face === "classic") return <>{text}</>;
  const badge = period && (
    <span className="ClockPeriod" dir="auto">
      {period}
    </span>
  );
  return (
    <span
      role="img"
      aria-label={text}
      className={`ClockFace ClockFace--${face}`}
      data-fields={groups.length}
      key={face}
    >
      <span className="ClockLine" dir="ltr" aria-hidden="true">
        {periodFirst && badge}
        {groups.map((group, i) => (
          <React.Fragment key={i}>
            {i > 0 && (
              <Separator
                face={face}
                second={i === 1 ? time.getSeconds() : undefined}
              />
            )}
            <span className="ClockGroup">
              {group.split("").map((value, j) => (
                <Digit face={face} key={j} value={value} />
              ))}
            </span>
          </React.Fragment>
        ))}
        {!periodFirst && badge}
      </span>
    </span>
  );
}
