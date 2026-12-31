import Slider from "../../../views/shared/Slider";
import React from "react";
import { defaultData, Props } from "./types";
import { useLabels } from "../../../hooks/useLabels";

const LinksSettings: React.FC<Pick<Props, "data" | "setData">> = ({
  data = defaultData,
  setData,
}) => {
  const t = useLabels();
  const rows = data.rows ?? 3;
  const columns = data.columns ?? 6;
  const size = data.iconSize ?? 60;
  const radius = data.iconRadius ?? 50;
  return (
    <div className="LinksSettings">
      <div className="LinksSettings-grid">
        <label>
          {t("每页行数", "Rows")}
          <select
            value={rows}
            onChange={(e) => setData({ ...data, rows: Number(e.target.value) })}
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          {t("每行列数", "Columns")}
          <select
            value={columns}
            onChange={(e) =>
              setData({ ...data, columns: Number(e.target.value) })
            }
          >
            {[3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      <p>
        {t(
          "窗口较小时会自动减少行数或列数。",
          "Smaller windows fit fewer rows or columns.",
        )}
      </p>
      <label>
        {t("图标大小", "Icon size")} <output>{size}%</output>
        <Slider
          min={35}
          max={85}
          value={size}
          onChange={(e) =>
            setData({ ...data, iconSize: Number(e.target.value) })
          }
        />
      </label>
      <label>
        {t("图标圆角", "Corner radius")} <output>{radius}%</output>
        <Slider
          min={0}
          max={50}
          value={radius}
          onChange={(e) =>
            setData({ ...data, iconRadius: Number(e.target.value) })
          }
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={!!data.hideNames}
          onChange={() => setData({ ...data, hideNames: !data.hideNames })}
        />
        {t("隐藏图标名称", "Hide labels")}
      </label>
      <label>
        <input
          type="checkbox"
          checked={data.linkOpenStyle}
          onChange={() =>
            setData({ ...data, linkOpenStyle: !data.linkOpenStyle })
          }
        />
        {t("在新标签页中打开网站", "Open links in a new tab")}
      </label>
      <button
        type="button"
        className="LinksSettings-reset"
        onClick={() =>
          setData({
            ...data,
            rows: 3,
            columns: 6,
            iconRadius: 50,
            iconSize: 60,
            hideNames: false,
          })
        }
      >
        {t("恢复默认布局", "Restore default layout")}
      </button>
      <p>
        {t(
          "右键或长按进入编辑。拖到图标之间排序，停在图标中心可成组。拖至屏幕边缘可翻页，在最后一页向右拖可新建一页。",
          "Right-click or hold to edit. Drag between sites to reorder, or hold over one to group. Pause at an edge to turn the page, or at the last right edge to start a new one.",
        )}
      </p>
    </div>
  );
};
export default LinksSettings;
