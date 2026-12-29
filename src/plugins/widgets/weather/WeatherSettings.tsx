import { useLabels } from "../../../hooks/useLabels";
import React, { FC } from "react";
import LocationInput from "./LocationInput";
import { defaultData, Props } from "./types";

const WeatherSettings: FC<Props> = ({ data = defaultData, setData }) => {
  const t = useLabels();
  return (
    <div className="WeatherSettings">
      <LocationInput
        latitude={data.latitude}
        longitude={data.longitude}
        onChange={(location) => setData({ ...data, ...location })}
      />

      {data.latitude && data.latitude ? (
        <>
          <label>
            {t("名称", "Name")}
            <input
              type="text"
              value={data.name || ""}
              placeholder={t("选填", "Optional name")}
              onChange={(event) =>
                setData({ ...data, name: event.target.value || undefined })
              }
            />
          </label>

          <hr />

          <label>
            <input
              type="checkbox"
              checked={data.showDetails}
              onChange={() =>
                setData({ ...data, showDetails: !data.showDetails })
              }
            />{" "}
            {t("显示详细信息", "Show extended details")}
          </label>

          <label>
            <input
              type="radio"
              checked={data.units === "si"}
              onChange={() => setData({ ...data, units: "si" })}
            />{" "}
            {t("公制单位", "Metric units")}
          </label>

          <label>
            <input
              type="radio"
              checked={data.units === "us"}
              onChange={() => setData({ ...data, units: "us" })}
            />{" "}
            {t("英制单位", "Imperial units")}
          </label>

          <p>
            <a
              href="https://open-meteo.com/"
              rel="noopener noreferrer"
              target="_blank"
            >
              {t(
                "天气数据来自 Open-Meteo.com",
                "Weather data by Open-Meteo.com",
              )}
            </a>
          </p>
        </>
      ) : null}
    </div>
  );
};

export default WeatherSettings;
