import React from "react";
import { addWidget, removeWidget, reorderWidget } from "../../db/action";
import { selectWidgets } from "../../db/select";
import { db } from "../../db/state";
import { useLabels } from "../../hooks/useLabels";
import { useSelector } from "../../lib/db/react";
import { widgetConfigs } from "../../plugins";
import { Icon } from "../shared";
import Widget from "./Widget";
import { widgetName } from "./widgetNames";

const Widgets: React.FC = () => {
  const widgets = useSelector(db, selectWidgets);
  const t = useLabels();
  const add = t("添加组件", "Add widget");
  return (
    <section className="Settings-widgets Sheet-row">
      <div className="Settings-heading">
        <h3>{t("小组件", "Widgets")}</h3>
        <label className="Settings-add">
          <Icon name="plus" />
          {add}
          <select
            value=""
            aria-label={add}
            onChange={(event) => addWidget(event.target.value)}
          >
            <option disabled value="">
              {add}
            </option>
            {widgetConfigs.map(({ key, name }) => (
              <option key={key} value={key}>
                {t(widgetName(key, name).zh, name)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="Settings-group">
        {widgets.map((widget, index) => (
          <Widget
            key={widget.id}
            plugin={widget}
            onMoveUp={
              index > 0 ? () => reorderWidget(index, index - 1) : undefined
            }
            onMoveDown={
              index < widgets.length - 1
                ? () => reorderWidget(index, index + 1)
                : undefined
            }
            onRemove={() => removeWidget(widget.id)}
          />
        ))}
      </div>
    </section>
  );
};
export default Widgets;
