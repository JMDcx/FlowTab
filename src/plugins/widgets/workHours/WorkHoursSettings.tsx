import { useLabels } from "../../../hooks/useLabels";
import React, { FC } from "react";

import { Props, defaultData } from "./types";

const daysList = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const WorkHoursSettings: FC<Props> = ({ data = defaultData, setData }) => {
  const t = useLabels();
  return (
    <div className="WorkHoursSettings">
      <label>
        {t("开始时间", "Start time")}
        <input
          type="time"
          value={data.startTime}
          onChange={(event) =>
            setData({ ...data, startTime: event.target.value })
          }
        />
      </label>
      <label>
        {t("结束时间", "End time")}
        <input
          type="time"
          value={data.endTime}
          onChange={(event) =>
            setData({ ...data, endTime: event.target.value })
          }
        />
      </label>
      {daysList.map((day, index) => (
        <div key={t("星期" + "日一二三四五六"[index], day)}>
          <label>
            <input
              type="checkbox"
              checked={data.days.includes(index)}
              onChange={(event) =>
                setData({
                  ...data,
                  days: event.target.checked
                    ? [...data.days, index]
                    : data.days.filter((day) => day !== index),
                })
              }
            />
            {t("星期" + "日一二三四五六"[index], day)}
          </label>
        </div>
      ))}
    </div>
  );
};

export default WorkHoursSettings;
