import { useLabels } from "../../../hooks/useLabels";
import React, { FC } from "react";

import { Props, defaultData } from "./types";

const GradientSettings: FC<Props> = ({ data = defaultData, setData }) => {
  const t = useLabels();
  return (
    <div className="GradientSettings">
      <label>
        {t("起始颜色", "From Colour")}
        <input
          type="color"
          value={data.from}
          onChange={(event) => setData({ ...data, from: event.target.value })}
        />
      </label>

      <label>
        {t("结束颜色", "To Colour")}
        <input
          type="color"
          value={data.to}
          onChange={(event) => setData({ ...data, to: event.target.value })}
        />
      </label>

      <label>
        {t("渐变角度（0–360°）", "Angle (0-360)")}
        <input
          type="number"
          value={data.angle}
          onChange={(event) =>
            setData({ ...data, angle: Number(event.target.value) })
          }
        />
      </label>
    </div>
  );
};

export default GradientSettings;
