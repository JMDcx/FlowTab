import { useLabels } from "../../hooks/useLabels";
import React from "react";
import { WidgetPosition } from "../../db/state";
import { Icon, IconButton } from "../shared";
import "./PositionInput.css";

const positions = [
  {
    value: "topLeft",
    icon: "arrow-up-left",
  },
  {
    value: "topCentre",
    icon: "arrow-up",
  },
  {
    value: "topRight",
    icon: "arrow-up-right",
  },
  {
    value: "middleLeft",
    icon: "arrow-left",
  },
  {
    value: "middleCentre",
    icon: "move",
  },
  {
    value: "middleRight",
    icon: "arrow-right",
  },
  {
    value: "bottomLeft",
    icon: "arrow-down-left",
  },
  {
    value: "bottomCentre",
    icon: "arrow-down",
  },
  {
    value: "bottomRight",
    icon: "arrow-down-right",
  },
] as const;

type Props = {
  value: WidgetPosition;
  onChange: (value: WidgetPosition) => void;
};

const PositionInput: React.FC<Props> = ({ value, onChange }) => {
  const t = useLabels();
  return (
    <div className="PositionInput">
      <label>{t("位置", "Position")}</label>

      <div className="grid">
        {positions.map((position, i) => (
          <IconButton
            key={position.value}
            title={t(
              [
                "左上",
                "上方",
                "右上",
                "左侧",
                "居中",
                "右侧",
                "左下",
                "下方",
                "右下",
              ][i],
              position.value,
            )}
            onClick={() => onChange(position.value)}
            primary={value === position.value}
          >
            <Icon name={position.icon} />
          </IconButton>
        ))}
      </div>
    </div>
  );
};

export default PositionInput;
