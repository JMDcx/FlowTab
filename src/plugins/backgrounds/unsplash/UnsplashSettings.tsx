import { useLabels } from "../../../hooks/useLabels";
import React from "react";
import { Icon } from "../../../views/shared";
import { DebounceInput } from "../../shared";
import topics from "./topics.json";
import { defaultData, Props } from "./types";

const UnsplashSettings: React.FC<Props> = ({ data = defaultData, setData }) => {
  const t = useLabels();
  return (
    <div className="UnsplashSettings">
      <label>
        <span style={{ float: "right" }}>
          {data.paused ? (
            <span className="text--grey">{t("已暂停", "Paused")} </span>
          ) : null}
          <button
            type="button"
            aria-label={
              data.paused ? t("继续更换", "Resume") : t("暂停更换", "Pause")
            }
            onClick={() => setData({ ...data, paused: !data.paused })}
          >
            <Icon name={data.paused ? "play" : "pause"} />
          </button>
        </span>
        {t("更换频率", "Show a new photo")}
        <select
          value={data.timeout}
          onChange={(event) =>
            setData({ ...data, timeout: Number(event.target.value) })
          }
        >
          <option value="0">{t("每次打开新标签页", "Every new tab")}</option>
          <option value="300">{t("每 5 分钟", "Every 5 minutes")}</option>
          <option value="900">{t("每 15 分钟", "Every 15 minutes")}</option>
          <option value="3600">{t("每小时", "Every hour")}</option>
          <option value="86400">{t("每天", "Every day")}</option>
          <option value="604800">{t("每周", "Every week")}</option>
        </select>
      </label>

      <label>
        <input
          type="radio"
          checked={data.by === "official"}
          onChange={() => setData({ ...data, by: "official" })}
        />{" "}
        {t("官方精选", "Official Collection")}
      </label>

      <label>
        <input
          type="radio"
          checked={data.by === "topics"}
          onChange={() => setData({ ...data, by: "topics" })}
        />{" "}
        {t("主题", "Topic")}
      </label>

      <label>
        <input
          type="radio"
          checked={data.by === "search"}
          onChange={() => setData({ ...data, by: "search" })}
        />{" "}
        {t("关键词搜索", "Search")}
      </label>

      <label>
        <input
          type="radio"
          checked={data.by === "collections"}
          onChange={() => setData({ ...data, by: "collections" })}
        />{" "}
        {t("收藏集", "Collection")}
      </label>

      {data.by === "topics" && (
        <label>
          {t("主题", "Topic")}
          <select
            value={data.topics}
            onChange={(event) =>
              setData({ ...data, topics: event.target.value })
            }
          >
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.title}
              </option>
            ))}
          </select>
        </label>
      )}

      {data.by === "search" && (
        <>
          <label>
            {t("关键词", "Tags")}
            <DebounceInput
              type="text"
              value={data.search}
              placeholder={t("风景、动物等", "Landscapes or animals")}
              onChange={(value) => setData({ ...data, search: value })}
              wait={500}
            />
          </label>

          <label>
            <input
              type="checkbox"
              checked={data.featured}
              onChange={(event) =>
                setData({ ...data, featured: !data.featured })
              }
            />{" "}
            {t("仅显示精选图片", "Only featured images")}
          </label>
        </>
      )}

      {data.by === "collections" && (
        <label>
          {t("收藏集", "Collection")}
          <DebounceInput
            type="text"
            value={data.collections}
            placeholder={t("收藏集编号", "Collection ID number")}
            onChange={(value) => setData({ ...data, collections: value })}
            wait={500}
          />
        </label>
      )}
    </div>
  );
};

export default UnsplashSettings;
