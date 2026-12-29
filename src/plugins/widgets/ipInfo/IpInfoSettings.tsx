import { useLabels } from "../../../hooks/useLabels";
import React from "react";
import { defaultData, Props } from "./types";

const IpInfoSettings: React.FC<Props> = ({ data = defaultData, setData }) => {
  const t = useLabels();
  return (
    <div className="IpInfoSettings">
      <label>
        <input
          type="checkbox"
          checked={data.displayCity}
          onChange={() => setData({ ...data, displayCity: !data.displayCity })}
        />
        {t("显示城市", "Display City")}
      </label>

      <label>
        <input
          type="checkbox"
          checked={data.displayCountry}
          onChange={() =>
            setData({ ...data, displayCountry: !data.displayCountry })
          }
        />
        {t("显示国家", "Display Country")}
      </label>
    </div>
  );
};

export default IpInfoSettings;
