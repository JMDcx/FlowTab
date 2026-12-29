import { useLabels } from "../../../hooks/useLabels";
import React, { FC } from "react";

import { Props, defaultData } from "./types";

const GreetingSettings: FC<Props> = ({ data = defaultData, setData }) => {
  const t = useLabels();
  return (
    <div className="GreetingSettings">
      <label>
        {t("名字", "Name")}
        <input
          type="text"
          value={data.name ?? ""}
          onChange={(event) => setData({ name: event.target.value })}
        />
      </label>
    </div>
  );
};

export default GreetingSettings;
