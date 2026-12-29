import { useLabels } from "../../../hooks/useLabels";
import React, { FC } from "react";

import { Props, defaultData } from "./types";
import ClockFace from "./ClockFace";
import { clockStyles, resolveStyle } from "./clockStyles";
import TimeZoneInput from "../../../views/shared/timeZone/TimeZoneInput";

const specimen = new Date(2026, 0, 1, 8, 26, 8);

const TimeSettings: FC<Props> = ({ data = defaultData, setData }) => {
  const t = useLabels();
  return (
    <div className="TimeSettings">
      {data.mode === "digital" && (
        <div
          className="ClockPicker"
          role="group"
          aria-label={t("时钟样式", "Clock style")}
        >
          {clockStyles.map(({ id, zh, en }) => (
            <button
              type="button"
              key={id}
              aria-pressed={id === resolveStyle(data.clockStyle)}
              onClick={() => setData({ ...data, clockStyle: id })}
            >
              <span className="ClockPicker-sample" aria-hidden="true">
                <ClockFace
                  clockStyle={id}
                  time={specimen}
                  locale="en-GB"
                  hour12={false}
                  showMinutes
                  showSeconds={false}
                />
              </span>
              {t(zh, en)}
            </button>
          ))}
        </div>
      )}
      <label>
        {t("时钟名称", "Name")}
        <input
          type="text"
          value={data.name ?? ""}
          placeholder={t("选填", "Optional name")}
          onChange={(event) => setData({ ...data, name: event.target.value })}
        />
      </label>

      <label>
        {t("时区", "Time Zone")}
        <TimeZoneInput
          timeZone={data.timeZone}
          onChange={(timeZone) => setData({ ...data, timeZone })}
        />
      </label>

      <label>
        <input
          type="radio"
          checked={data.mode === "analogue"}
          onChange={() => setData({ ...data, mode: "analogue" })}
        />{" "}
        {t("模拟时钟", "Analogue")}
      </label>

      <label>
        <input
          type="radio"
          checked={data.mode === "digital" && data.hour12}
          onChange={() => setData({ ...data, mode: "digital", hour12: true })}
        />{" "}
        {t("12 小时制", "12-hour digital")}
      </label>

      <label>
        <input
          type="radio"
          checked={data.mode === "digital" && !data.hour12}
          onChange={() => setData({ ...data, mode: "digital", hour12: false })}
        />{" "}
        {t("24 小时制", "24-hour digital")}
      </label>

      <label>
        <input
          type="checkbox"
          checked={data.showSeconds}
          onChange={() => setData({ ...data, showSeconds: !data.showSeconds })}
        />{" "}
        {t("显示秒", "Display seconds")}
      </label>

      <label>
        <input
          type="checkbox"
          checked={data.showMinutes}
          onChange={() => setData({ ...data, showMinutes: !data.showMinutes })}
        />{" "}
        {t("显示分钟", "Display minutes")}
      </label>

      {data.mode === "digital" && data.hour12 && (
        <label>
          <input
            type="checkbox"
            checked={data.showDayPeriod}
            onChange={() =>
              setData({ ...data, showDayPeriod: !data.showDayPeriod })
            }
          />{" "}
          {t("显示上午和下午", "Display day period")}
        </label>
      )}

      <label>
        <input
          type="checkbox"
          checked={data.showDate}
          onChange={() => setData({ ...data, showDate: !data.showDate })}
        />{" "}
        {t("显示日期", "Display date")}
      </label>
    </div>
  );
};

export default TimeSettings;
