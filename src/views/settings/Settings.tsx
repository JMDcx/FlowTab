import React from "react";
import { UiContext } from "../../contexts/ui";
import { exportStore, importStore, resetStore } from "../../db/action";
import { useLabels } from "../../hooks/useLabels";
import SideSheet from "../shared/SideSheet";
import { Icon } from "../shared";
import Background from "./Background";
import "./Settings.sass";
import System from "./System";
import Widgets from "./Widgets";

const Settings: React.FC = () => {
  const t = useLabels();
  const { toggleSettings } = React.useContext(UiContext);

  const handleReset = () => {
    if (
      confirm(
        t(
          "确定清除所有 FlowTab 设置和导航网址吗？此操作无法撤销。",
          "Reset all FlowTab settings and shortcuts? This cannot be undone.",
        ),
      )
    )
      resetStore();
  };

  const handleExport = () => {
    const json = exportStore();
    const url = URL.createObjectURL(
      new Blob([json], { type: "application/json" }),
    );

    const a = document.createElement("a");
    document.body.appendChild(a);
    a.style.display = "none";
    a.href = url;
    a.download = "flowtab.json";
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const handleImport = () => {
    const input = document.createElement("input");
    document.body.appendChild(input);
    input.style.display = "none";
    input.type = "file";
    input.accept = ".json,application/json";
    input.addEventListener("cancel", () => input.remove());
    input.addEventListener("change", function () {
      if (this.files) {
        const file = this.files[0];
        const reader = new FileReader();
        reader.addEventListener("load", (event) => {
          if (event.target && event.target.result) {
            try {
              const state = JSON.parse(event.target.result as string);
              importStore(state);
            } catch (error) {
              alert(
                t("无法导入此文件。", "Invalid import file. ") +
                  (error instanceof Error ? error.message : "Unknown error"),
              );
            }
          }
        });
        reader.readAsText(file);
      }
      document.body.removeChild(input);
    });
    input.click();
  };

  return (
    <SideSheet
      side="left"
      className="Settings"
      title={t("FlowTab 设置", "FlowTab settings")}
      onClose={toggleSettings}
    >
      <div className="Sheet-scroll Settings-content">
        <Background />
        <Widgets />
        <System />
        <section className="Settings-config Sheet-row">
          <h3>{t("配置文件", "Configuration")}</h3>
          <div className="Settings-actions">
            <button
              type="button"
              className="Settings-import"
              onClick={handleImport}
            >
              <Icon name="upload" />
              {t("导入", "Import")}
            </button>
            <button
              type="button"
              className="Settings-export"
              onClick={handleExport}
            >
              <Icon name="download" />
              {t("导出", "Export")}
            </button>
            <button
              type="button"
              className="Settings-reset"
              onClick={handleReset}
            >
              <Icon name="rotate-ccw" />
              {t("重置", "Reset")}
            </button>
          </div>
          <p className="info">
            {t(
              "设置保存在本机浏览器，可通过 JSON 文件迁移。",
              "Settings are saved in this browser. Use a JSON file to move them to another device.",
            )}
          </p>
        </section>
      </div>
    </SideSheet>
  );
};

export default React.memo(Settings);
