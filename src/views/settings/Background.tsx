import Slider from "../shared/Slider";
import React from "react";
import { setBackground } from "../../db/action";
import { BackgroundDisplay, db } from "../../db/state";
import { useLabels } from "../../hooks/useLabels";
import { useKey } from "../../lib/db/react";
import { backgroundConfigs, getConfig } from "../../plugins";
import Plugin from "../shared/Plugin";
import ToggleSection from "../shared/ToggleSection";

const Background: React.FC = () => {
  const t = useLabels();
  const [data, setData] = useKey(db, "background");
  const plugin = getConfig(data.key);
  const name = (key: string) =>
    key === "background/gradient"
      ? t("渐变色", "Gradient")
      : key === "background/image"
        ? t("本地图片", "My images")
        : getConfig(key).name;
  const setDisplay = (display: BackgroundDisplay) =>
    setData({ ...data, display: { ...data.display, ...display } });
  const blur = data.display.blur ?? 0;
  const light = Math.round((data.display.luminosity ?? 0) * 100);

  return (
    <section className="Settings-wallpaper Sheet-row">
      <h3>{t("外观", "Appearance")}</h3>
      <div className="Settings-group">
        <ToggleSection
          name={t("背景", "Background")}
          icon="image"
          value={name(data.key)}
        >
          <label>
            {t("背景来源", "Source")}
            <select
              value={data.key}
              onChange={(e) => setBackground(e.target.value)}
            >
              {backgroundConfigs.map((item) => (
                <option key={item.key} value={item.key}>
                  {name(item.key)}
                </option>
              ))}
            </select>
          </label>
          {plugin.settingsComponent && (
            <Plugin id={data.id} component={plugin.settingsComponent} />
          )}
          {plugin.supportsBackdrop && (
            <ToggleSection
              name={t("模糊与亮度", "Blur and brightness")}
              icon="sun"
            >
              <label>
                {t("模糊", "Blur")}
                <output>{blur} px</output>
                <Slider
                  min={0}
                  max={50}
                  step={2}
                  value={blur}
                  onChange={(e) => setDisplay({ blur: Number(e.target.value) })}
                />
              </label>
              <label>
                {t("亮度", "Brightness")}
                <output>{light}%</output>
                <Slider
                  min={-100}
                  max={100}
                  step={10}
                  value={light}
                  onChange={(e) =>
                    setDisplay({ luminosity: Number(e.target.value) / 100 })
                  }
                />
              </label>
            </ToggleSection>
          )}
        </ToggleSection>
      </div>
    </section>
  );
};

export default Background;
