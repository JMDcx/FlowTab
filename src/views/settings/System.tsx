import React from "react";
import { db } from "../../db/state";
import { useKey } from "../../lib/db/react";
import { useLabels } from "../../hooks/useLabels";
import TimeZoneInput from "../shared/timeZone/TimeZoneInput";
import { Icon } from "../shared";

const System: React.FC = () => {
  const [locale, setLocale] = useKey(db, "locale");
  const [timeZone, setTimeZone] = useKey(db, "timeZone");
  const t = useLabels();
  return (
    <section className="Settings-system Sheet-row">
      <h3>{t("通用", "General")}</h3>
      <div className="Settings-group">
        <label>
          <Icon name="globe" />
          {t("语言", "Language")}
          <select
            value={locale === "zh" ? "zh-CN" : locale}
            onChange={(e) => setLocale(e.target.value)}
          >
            <option value="en">English</option>
            <option value="zh-CN">简体中文</option>
            <option value="zh-TW">繁體中文</option>
          </select>
        </label>
        <label>
          <Icon name="map-pin" />
          {t("时区", "Time zone")}
          <TimeZoneInput timeZone={timeZone} onChange={setTimeZone} />
        </label>
      </div>
    </section>
  );
};

export default System;
