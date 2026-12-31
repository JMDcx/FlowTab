import React, { useState } from "react";
import SideSheet from "../../../views/shared/SideSheet";
import { Icon } from "../../../views/shared";
import {
  asLink,
  favorites,
  Group,
  groups,
  missingSites,
  parseAddress,
  searchSites,
  sites,
} from "./catalog";
import LinkEditor from "./LinkEditorModal";
import LinksSettings from "./LinksSettings";
import SiteIcon from "./SiteIcon";
import type { Data, Link } from "./types";
import { isFolder } from "./folders";
import { useLabels } from "../../../hooks/useLabels";
import "./LinkDrawer.sass";

export type Panel = "library" | "custom" | "layout" | number;
type Props = {
  panel: Panel;
  setPanel: (panel: Panel) => void;
  data: Data;
  setData: (data: Data) => void;
  onClose: () => void;
  onDelete: (index: number) => void;
  onAdd: (links: Link[]) => void;
};

const groupIcons: Record<Group, string> = {
  popular: "star",
  ai: "cpu",
  work: "briefcase",
  search: "globe",
  dev: "code",
  study: "book-open",
  social: "message-circle",
  media: "play-circle",
  design: "image",
  life: "shopping-bag",
};

const LinkDrawer: React.FC<Props> = ({
  data,
  setData,
  panel,
  setPanel,
  onClose,
  onDelete,
  onAdd,
}) => {
  const t = useLabels();
  const [group, setGroup] = useState<Group>("popular");
  const [query, setQuery] = useState("");
  const [customUrl, setCustomUrl] = useState("");
  const [status, setStatus] = useState("");
  const editing = typeof panel === "number";
  const entry = editing ? data.links[panel] : undefined;
  const term = query.trim().toLowerCase();
  const choices = term
    ? searchSites(term)
    : group === "popular"
      ? favorites
      : sites.filter((site) => site.group === group);
  const available = new Set(missingSites(data.links, choices));
  const add = (links: Link[]) => {
    onAdd(links);
    setStatus(
      links.length === 1
        ? t("已添加 ", "Added ") + links[0].name
        : t(
            "已添加 " + links.length + " 个网站",
            "Added " + links.length + " sites",
          ),
    );
  };

  const categories = Object.keys(groups) as Group[];
  const activeGroup = categories.indexOf(group);

  const tabs = [
    ["library", "compass", t("网站库", "Sites")],
    ["custom", "edit-3", t("自定义", "Custom")],
    ["layout", "grid", t("布局", "Layout")],
  ] as const;

  return (
    <SideSheet
      className="LinkDrawer"
      side="right"
      title={
        editing ? t("编辑图标", "Edit shortcut") : t("快捷导航", "Shortcuts")
      }
      onClose={onClose}
    >
      {(dismiss) => (
        <>
          {!editing && (
            <header
              className="LinkDrawer-tabs"
              style={
                {
                  "--tab": tabs.findIndex(([id]) => id === panel),
                } as React.CSSProperties
              }
            >
              {tabs.map(([id, icon, title]) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={panel === id}
                  onClick={() => {
                    setPanel(id);
                    setStatus("");
                    setCustomUrl("");
                  }}
                >
                  <Icon name={icon} />
                  {title}
                </button>
              ))}
            </header>
          )}
          {panel === "library" ? (
            <>
              <div className="LinkDrawer-search Sheet-row">
                <Icon name="search" />
                <input
                  autoFocus
                  data-initial-focus
                  type="search"
                  value={query}
                  aria-label={t("搜索网站", "Search sites")}
                  placeholder={t(
                    "搜索网站或粘贴网址",
                    "Search sites or paste a URL",
                  )}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setStatus("");
                  }}
                />
              </div>
              <div className="LinkDrawer-catalog">
                {!term && (
                  <nav
                    aria-label={t("网站分类", "Categories")}
                    style={
                      {
                        "--x": activeGroup % 5,
                        "--y": Math.floor(activeGroup / 5),
                      } as React.CSSProperties
                    }
                  >
                    {categories.map((key) => (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={group === key && !term}
                        onClick={() => {
                          setGroup(key);
                          setQuery("");
                          setStatus("");
                        }}
                      >
                        <Icon name={groupIcons[key]} />
                        {t(groups[key][0], groups[key][1])}
                      </button>
                    ))}
                  </nav>
                )}
                <section key={term || group} className="LinkDrawer-list">
                  <h3>
                    <span>
                      {term
                        ? t("搜索结果", "Results")
                        : t(groups[group][0], groups[group][1])}
                    </span>
                    <small>{choices.length}</small>
                  </h3>
                  {!term && group === "popular" && available.size > 1 && (
                    <button
                      type="button"
                      className="primary Sheet-row"
                      onClick={() => add(Array.from(available, asLink))}
                    >
                      {t("一键补齐常用网站", "Add missing favorites")} (
                      {available.size})
                    </button>
                  )}
                  {choices.map((site, i) => (
                    <article
                      key={site.url}
                      className="Sheet-row"
                      style={{ "--i": i } as React.CSSProperties}
                    >
                      <SiteIcon link={site} />
                      <div>
                        <strong>{site.name}</strong>
                        <small>{site.host}</small>
                      </div>
                      <button
                        type="button"
                        disabled={!available.has(site)}
                        aria-label={
                          (available.has(site)
                            ? t("添加 ", "Add ")
                            : t("已添加 ", "Already added ")) + site.name
                        }
                        onClick={() => add([asLink(site)])}
                      >
                        {available.has(site) ? (
                          <span key="add">
                            <Icon name="plus" />
                            {t("添加", "Add")}
                          </span>
                        ) : (
                          <span key="added">
                            <Icon name="check" />
                            {t("已添加", "Added")}
                          </span>
                        )}
                      </button>
                    </article>
                  ))}
                  {term && (
                    <div className="LinkDrawer-custom">
                      {!choices.length && (
                        <p>{t("没有匹配的网站", "No sites found")}</p>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setCustomUrl(
                            parseAddress(query)?.hostname.includes(".")
                              ? query
                              : "",
                          );
                          setPanel("custom");
                        }}
                      >
                        <Icon name="plus" />
                        {t("自定义网站", "Custom site")}
                      </button>
                    </div>
                  )}
                </section>
              </div>
              <footer role="status">
                {status ? (
                  <span key={status}>
                    <Icon name="check-circle" />
                    {status}
                  </span>
                ) : (
                  t(
                    "右键编辑，拖到图标之间排序，重叠停留即可成组。",
                    "Drag between sites to reorder. Hold over a site to group.",
                  )
                )}
              </footer>
            </>
          ) : panel === "layout" ? (
            <div className="LinkDrawer-scroll Sheet-scroll Sheet-row">
              <LinksSettings data={data} setData={setData} />
            </div>
          ) : (
            <LinkEditor
              key={panel}
              initialValue={entry && !isFolder(entry) ? entry : undefined}
              initialUrl={customUrl}
              radius={data.iconRadius ?? 50}
              onClose={dismiss}
              onDelete={editing ? () => onDelete(panel) : undefined}
              onSave={(link) => {
                if (editing)
                  setData({
                    ...data,
                    links: data.links.map((v, i) => (i === panel ? link : v)),
                  });
                else onAdd([link]);
                dismiss();
              }}
            />
          )}
        </>
      )}
    </SideSheet>
  );
};

export default LinkDrawer;
