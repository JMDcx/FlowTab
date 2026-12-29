import React from "react";
import { setWidgetDisplay } from "../../db/action";
import { WidgetState, db } from "../../db/state";
import { useLabels } from "../../hooks/useLabels";
import { useValue } from "../../lib/db/react";
import { getConfig } from "../../plugins";
import { engines } from "../../plugins/widgets/search/engines";
import { defaultData as links } from "../../plugins/widgets/links/types";
import { DownIcon, IconButton, RemoveIcon, UpIcon } from "../shared";
import PluginContainer from "../shared/Plugin";
import ToggleSection from "../shared/ToggleSection";
import "./Widget.sass";
import WidgetDisplay from "./WidgetDisplay";
import { widgetName } from "./widgetNames";

type Props = {
  plugin: WidgetState;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onRemove: () => void;
};

function useSummary(plugin: WidgetState) {
  const t = useLabels();
  const data = useValue(db, `data/${plugin.id}`) as
    | {
        links?: unknown[];
        mode?: string;
        hour12?: boolean;
        searchEngine?: string;
      }
    | undefined;
  switch (plugin.key) {
    case "widget/links": {
      const count = (data?.links ?? links.links).length;
      return t(count + " 个网站", count + (count === 1 ? " site" : " sites"));
    }
    case "widget/time":
      return data?.mode === "analogue"
        ? t("模拟时钟", "Analog")
        : data?.hour12
          ? t("12 小时制", "12-hour")
          : t("24 小时制", "24-hour");
    case "widget/search":
      return BUILD_TARGET === "chromium" && BUILD_FLAVOR === "chrome"
        ? t("浏览器默认", "Browser default")
        : engines.find((e) => e.key === (data?.searchEngine ?? "google"))?.name;
    default:
      return undefined;
  }
}

const Widget: React.FC<Props> = ({
  plugin,
  onMoveDown,
  onMoveUp,
  onRemove,
}) => {
  const { name, settingsComponent } = getConfig(plugin.key);
  const setDisplay = setWidgetDisplay.bind(null, plugin.id);
  const { zh, icon } = widgetName(plugin.key, name);
  const summary = useSummary(plugin);
  const t = useLabels();
  return (
    <div className="Widget">
      <ToggleSection name={t(zh, name)} icon={icon} value={summary}>
        {settingsComponent && (
          <div className="settings">
            <PluginContainer id={plugin.id} component={settingsComponent} />
          </div>
        )}
        <ToggleSection name={t("位置与大小", "Position and size")} icon="move">
          <WidgetDisplay display={plugin.display} onChange={setDisplay} />
        </ToggleSection>
        <ToggleSection name={t("字体与颜色", "Font and color")} icon="type">
          <label>
            {t("字体", "Font family")}
            <input
              type="text"
              value={plugin.display.fontFamily ?? ""}
              placeholder={t("系统默认", "System font")}
              onChange={(e) => setDisplay({ fontFamily: e.target.value })}
            />
          </label>
          <label>
            {t("字重", "Weight")}
            <select
              value={plugin.display.fontWeight ?? ""}
              onChange={(e) =>
                setDisplay({
                  fontWeight: e.target.value
                    ? Number(e.target.value)
                    : undefined,
                })
              }
            >
              <option value="">{t("默认", "Default")}</option>
              <option value="100">{t("极细", "Thin")}</option>
              <option value="300">{t("细体", "Light")}</option>
              <option value="400">{t("常规", "Regular")}</option>
              <option value="500">{t("中等", "Medium")}</option>
              <option value="700">{t("粗体", "Bold")}</option>
              <option value="900">{t("特粗", "Black")}</option>
            </select>
          </label>
          <label>
            {t("颜色", "Color")}
            <input
              type="color"
              value={plugin.display.colour ?? "#ffffff"}
              onChange={(e) => setDisplay({ colour: e.target.value })}
            />
          </label>
        </ToggleSection>
        <div className="Widget-actions">
          {onMoveUp && (
            <IconButton title={t("上移组件", "Move up")} onClick={onMoveUp}>
              <UpIcon />
            </IconButton>
          )}
          {onMoveDown && (
            <IconButton title={t("下移组件", "Move down")} onClick={onMoveDown}>
              <DownIcon />
            </IconButton>
          )}
          <button type="button" onClick={onRemove}>
            <RemoveIcon />
            {t("移除组件", "Remove widget")}
          </button>
        </div>
      </ToggleSection>
    </div>
  );
};
export default Widget;
