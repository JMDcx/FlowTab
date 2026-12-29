import React, {
  FC,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { UiContext } from "../../../contexts/ui";
import Logo from "../../../views/shared/Logo";
import { Icon } from "../../../views/shared";
import { reorderLink } from "./actions";
import { displayName, parseAddress } from "./catalog";
import { clamp, getPage } from "./layout";
import LinkDrawer, { Panel } from "./LinkDrawer";
import LinkTile from "./LinkTile";
import { reducer } from "./reducer";
import { Props, defaultData, Link } from "./types";
import { usePageGestures } from "./usePageGestures";
import { useGrid } from "./useGrid";
import { useLabels } from "../../../hooks/useLabels";
import "./Links.sass";

const Links: FC<Props> = ({ data = defaultData, setData }) => {
  const t = useLabels();
  const root = useRef<HTMLDivElement>(null);
  const grid = useGrid(root, data);
  const { settings, errors } = useContext(UiContext);
  const [managing, setManaging] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  // Keep a link visible, not a stale page number, across resizes.
  const [anchor, setAnchor] = useState(0);
  const [dragOver, setDragOver] = useState<number>();
  const dragged = useRef<number>();
  const { links } = data;
  const { capacity } = grid;
  const { page, pages, start } = getPage(links.length, capacity, anchor);
  const [added, setAdded] = useState<number>();
  const current = links.slice(start, start + capacity);
  const addLabel = t("添加网站", "Add site");

  const navigate = useCallback(
    (next: number) => {
      setAnchor(next * capacity);
      setAdded(undefined);
    },
    [capacity],
  );
  const { track, neighbor, go } = usePageGestures(
    page,
    pages,
    !settings && !errors && panel === null,
    navigate,
  );

  function append(items: Link[]) {
    if (!items.length) return;
    setData({ ...data, links: [...links, ...items] });
    setAdded(links.length);
    setAnchor(links.length + items.length - 1);
  }

  function remove(index: number) {
    const label = displayName(links[index]);
    if (
      !window.confirm(
        t(
          "从导航中删除「" + label + "」？",
          "Remove “" + label + "” from your shortcuts?",
        ),
      )
    )
      return;
    setAdded(undefined);
    setData({ ...data, links: links.filter((_, i) => i !== index) });
    setAnchor(Math.max(0, Math.min(start, links.length - 2)));
    setPanel(null);
    if (links.length === 1) setManaging(false);
  }

  function move(to: number) {
    const from = dragged.current;
    setDragOver(undefined);
    dragged.current = undefined;
    if (from === undefined || from === to) return;
    setData({ ...data, links: reducer(links, reorderLink(from, to)) });
    setAnchor(to);
    setAdded(undefined);
  }

  useEffect(() => {
    if (!managing || panel !== null) return;
    function dismiss(event: PointerEvent) {
      if (
        !(event.target as Element).closest(
          ".LinkTile, .LinkTile-delete, .Links-controls, .Links-corner",
        )
      )
        setManaging(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [managing, panel]);

  useEffect(() => {
    if (settings || errors || panel !== null) return;
    function owns(target: EventTarget | null) {
      if (
        !(target instanceof Element) ||
        document.querySelector("dialog[open], .Modal-container")
      )
        return false;
      const activeGrid =
        target.closest(".Links") ?? document.querySelector(".Links");
      return activeGrid === root.current;
    }
    function onKey(event: KeyboardEvent) {
      if (
        !owns(event.target) ||
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      if (event.key === "Escape") {
        setManaging(false);
        return;
      }
      const el = event.target as HTMLElement;
      const arrow = event.key === "ArrowRight" || event.key === "ArrowLeft";
      if (
        el.isContentEditable ||
        el.matches("select,textarea") ||
        (el instanceof HTMLInputElement &&
          !(arrow && el.closest(".Search") && !el.value))
      )
        return;
      if (arrow && pages > 1) {
        event.preventDefault();
        go(page + (event.key === "ArrowRight" ? 1 : -1));
      } else if (!managing && /^[1-9]$/.test(event.key)) {
        const link = current[Number(event.key) - 1];
        const url = link && parseAddress(link.url);
        if (url)
          data.linkOpenStyle
            ? window.open(url.href, "_blank", "noopener,noreferrer")
            : window.location.assign(url.href);
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const style = {
    "--panel-scale": Math.min(
      1,
      (window.innerWidth - 438) / (grid.pitchX * grid.columns),
    ),
    "--columns": grid.columns,
    "--rows": grid.rows,
    "--cell-width": grid.pitchX + "px",
    "--cell-height": grid.pitchY + "px",
    "--diameter": grid.icon + "px",
    "--label-size": grid.font + "px",
    "--label-gap": grid.labelGap + "px",
    "--pager-height": grid.pager + "px",
  } as React.CSSProperties;

  const firstDot = clamp(page - 3, 0, Math.max(0, pages - 7));
  const open = () => {
    setManaging(false);
    setPanel("library");
  };

  function renderPage(n: number, side = 0) {
    const active = side === 0;
    const first = n * capacity;
    const items = active ? current : links.slice(first, first + capacity);
    return (
      <div
        key={n}
        className="Links-page"
        aria-hidden={!active || undefined}
        ref={(el) => {
          if (el) el.inert = !active;
        }}
        style={active ? undefined : { left: side * 100 + "%" }}
      >
        <div className="Links-grid">
          {items.map((link, i) => {
            const index = first + i;
            return (
              <div
                key={index + ":" + link.url}
                className={[
                  "Links-cell",
                  dragOver === index && "is-target",
                  active && added !== undefined && index >= added && "is-new",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onDragStart={(event) => {
                  dragged.current = index;
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", link.url);
                }}
                onDragOver={(event) => {
                  if (dragged.current === undefined) return;
                  event.preventDefault();
                  setDragOver(index);
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  move(index);
                }}
                onDragEnd={() => {
                  dragged.current = undefined;
                  setDragOver(undefined);
                }}
              >
                <LinkTile
                  link={link}
                  radius={data.iconRadius ?? 50}
                  managing={managing}
                  openInNewTab={data.linkOpenStyle}
                  onManage={() => setManaging(true)}
                  onEdit={() => setPanel(index)}
                  onDelete={() => remove(index)}
                />
              </div>
            );
          })}
          {!links.length && (
            <button
              type="button"
              className="LinkTile Links-empty"
              onClick={open}
            >
              <span className="LinkTile-circle">
                <Icon name="plus" />
              </span>
              <span className="LinkTile-label">{addLabel}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        ref={root}
        className={[
          "Links",
          managing && "Links--manage",
          data.hideNames && "Links--noNames",
        ]
          .filter(Boolean)
          .join(" ")}
        style={style}
        role="region"
        aria-label={t("快捷导航", "Quick links")}
      >
        <div className="Links-stage">
          <div className="Links-window">
            <div className="Links-track" ref={track}>
              {renderPage(page)}
              {neighbor && renderPage(neighbor.page, neighbor.side)}
            </div>
          </div>
        </div>
        <div className="Links-controls">
          {pages > 1 && (
            <nav
              className="Links-pagination"
              aria-label={t("切换导航页", "Shortcut pages")}
            >
              {pages > 7 && (
                <button
                  type="button"
                  disabled={!page}
                  onClick={() => go(page - 1)}
                  aria-label={t("上一页", "Previous page")}
                >
                  <Icon name="chevron-left" />
                </button>
              )}
              {Array.from(
                { length: Math.min(pages, 7) },
                (_, i) => firstDot + i,
              ).map((n) => (
                <button
                  key={n}
                  type="button"
                  className="Links-dot"
                  aria-label={t("第 " + (n + 1) + " 页", "Page " + (n + 1))}
                  title={n + 1 + " / " + pages}
                  aria-current={n === page ? "page" : undefined}
                  onClick={() => go(n)}
                  onDragOver={(e) => {
                    if (dragged.current !== undefined) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    move(Math.min(links.length - 1, n * capacity));
                  }}
                />
              ))}
              {pages > 7 && (
                <button
                  type="button"
                  disabled={page === pages - 1}
                  onClick={() => go(page + 1)}
                  aria-label={t("下一页", "Next page")}
                >
                  <Icon name="chevron-right" />
                </button>
              )}
            </nav>
          )}
          {managing && (
            <>
              <button type="button" onClick={open} aria-label={addLabel}>
                <Icon name="plus" />
              </button>
              <button
                type="button"
                onClick={() => setManaging(false)}
                aria-label={t("完成", "Done")}
              >
                <Icon name="check" />
              </button>
            </>
          )}
        </div>
      </div>
      {!settings &&
        !errors &&
        panel === null &&
        createPortal(
          <button
            type="button"
            className="Links-corner"
            title={t("添加网站与调整布局", "Add sites and customize layout")}
            aria-haspopup="dialog"
            aria-label={addLabel}
            onClick={open}
          >
            <Logo />
          </button>,
          document.body,
        )}
      {panel !== null && (
        <LinkDrawer
          panel={panel}
          setPanel={setPanel}
          data={data}
          setData={setData}
          onAdd={append}
          onDelete={remove}
          onClose={() => setPanel(null)}
        />
      )}
    </>
  );
};

export default Links;
