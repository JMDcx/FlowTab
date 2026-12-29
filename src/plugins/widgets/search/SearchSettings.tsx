import { useLabels } from "../../../hooks/useLabels";
import React, { FC } from "react";

import { engines } from "./engines";
import { Props, defaultData } from "./types";

const SearchSettings: FC<Props> = ({ data = defaultData, setData }) => {
  const t = useLabels();
  return (
    <div className="SearchSettings">
      {BUILD_TARGET === "chromium" && BUILD_FLAVOR === "chrome" ? (
        <p>
          {t(
            "使用 Chrome 的默认搜索引擎。",
            "Uses your default search engine in Chrome.",
          )}
        </p>
      ) : (
        <label>
          {t("搜索引擎", "Search Provider")}
          <select
            onChange={(event) =>
              setData({ ...data, searchEngine: event.target.value })
            }
            value={data.searchEngine}
          >
            {engines.map(({ key, name }) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}

      {BUILD_TARGET === "web" && (
        <label>
          {t("搜索建议来源", "Suggestions Provider")}
          <select
            onChange={(event) =>
              setData({ ...data, suggestionsEngine: event.target.value })
            }
            value={data.suggestionsEngine}
          >
            <option key="off" value="">
              {t("关闭", "Off")}
            </option>
            {engines
              .filter(({ suggest_url }) => Boolean(suggest_url))
              .map(({ key, name }) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
          </select>
        </label>
      )}

      {data.suggestionsEngine && (
        <label>
          {t("建议数量", "Suggestion quantity")}
          <input
            type="number"
            min="1"
            max="10"
            value={data.suggestionsQuantity}
            onChange={(event) =>
              setData({
                ...data,
                suggestionsQuantity: Number(event.target.value),
              })
            }
          />
        </label>
      )}
    </div>
  );
};

export default SearchSettings;
