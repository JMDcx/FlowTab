import Slider from "../shared/Slider";
import { useLabels } from "../../hooks/useLabels";
import React from "react";
import { WidgetDisplay as WidgetDisplayType } from "../../db/state";
import PositionInput from "./PositionInput";
import "./WidgetDisplay.css";

type Props = {
  display: WidgetDisplayType;
  onChange: (display: Partial<WidgetDisplayType>) => void;
};

const WidgetDisplay: React.FC<Props> = ({ display, onChange }) => {
  const t = useLabels();
  return (
    <div className="WidgetDisplay">
      <PositionInput
        value={display.position}
        onChange={(position) => onChange({ position })}
      />

      <label>
        {t("大小", "Size")}
        <output>{display.fontSize ?? 24} px</output>
        <br />
        <Slider
          value={display.fontSize ?? 24}
          min={2}
          max={100}
          step={2}
          onChange={(event) =>
            onChange({ fontSize: Number(event.target.value) })
          }
        />
      </label>
    </div>
  );
};

export default WidgetDisplay;
