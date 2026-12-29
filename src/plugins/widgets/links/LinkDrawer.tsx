import React, { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
import { useLabels } from "./useLabels";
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
  const dialog = useRef<HTMLDialogElement>(null);
  const [group, setGroup] = useState<Group>("popular");
  const [query, setQuery] = useState("");
  const [customUrl, setCustomUrl] = useState("");
  const [status, setStatus] = useState("");
  const editing = typeof panel === "number";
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

  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);

  const tabs = [
    ["library", "plus-square", t("添加网站", "Add site")],
    ["custom", "edit-3", t("自定义", "Custom")],
    ["layout", "grid", t("布局", "Layout")],
  ] as const;

  return createPortal(
    <dialog
      ref={dialog}
      className="LinkDrawer"
      aria-label={
        editing
          ? t("编辑图标", "Edit shortcut")
          : t("管理导航", "Manage shortcuts")
      }
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="LinkDrawer-panel">
        <button
          type="button"
          className="LinkDrawer-close"
          aria-label={t("关闭", "Close")}
          onClick={onClose}
        >
          <Icon name="x" />
        </button>
        <header>
          {editing ? (
            <h2>{t("编辑图标", "Edit shortcut")}</h2>
          ) : (
            tabs.map(([id, icon, title]) => (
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
            ))
          )}
        </header>
        {panel === "library" ? (
          <>
            <div className="LinkDrawer-search">
              <Icon name="search" />
              <input
                autoFocus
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
              <nav aria-label={t("网站分类", "Categories")}>
                {(Object.keys(groups) as Group[]).map((key) => (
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
              <section key={term || group} className="LinkDrawer-list">
                {!term && group === "popular" && available.size > 1 && (
                  <button
                    type="button"
                    className="primary"
                    onClick={() => add(Array.from(available, asLink))}
                  >
                    {t("一键补齐常用网站", "Add missing favorites")} (
                    {available.size})
                  </button>
                )}
                {choices.map((site) => (
                  <article key={site.url}>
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
                        t("添加", "Add")
                      ) : (
                        <>
                          <Icon name="check" />
                          {t("已添加", "Added")}
                        </>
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
              {status ||
                t(
                  "右键点击主页图标可编辑，拖动可排序。",
                  "Right-click shortcuts to edit. Drag to reorder.",
                )}
            </footer>
          </>
        ) : panel === "layout" ? (
          <div className="LinkDrawer-scroll">
            <LinksSettings data={data} setData={setData} />
          </div>
        ) : (
          <LinkEditor
            key={panel}
            initialValue={editing ? data.links[panel] : undefined}
            initialUrl={customUrl}
            radius={data.iconRadius ?? 50}
            onClose={onClose}
            onDelete={editing ? () => onDelete(panel) : undefined}
            onSave={(link) => {
              if (editing)
                setData({
                  ...data,
                  links: data.links.map((v, i) => (i === panel ? link : v)),
                });
              else onAdd([link]);
              onClose();
            }}
          />
        )}
      </div>
    </dialog>,
    document.body,
  );
};

export default LinkDrawer;
