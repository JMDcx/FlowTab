import React, { FC, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { UiContext } from "../../../contexts/ui";
import { Icon } from "../../../views/shared";
import { reorderLink } from "./actions";
import { displayName, parseAddress } from "./catalog";
import { clamp, getPage } from "./layout";
import LinkDrawer, { Panel } from "./LinkDrawer";
import LinkTile from "./LinkTile";
import { reducer } from "./reducer";
import { Props, defaultData, Link } from "./types";
import { useGrid } from "./useGrid";
import { useLabels } from "./useLabels";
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
  const lastWheel = useRef(-Infinity);
  const wheelLocked = useRef(false);
  const wheelDelta = useRef(0);
  const touch = useRef<{ x: number; y: number }>();
  const { links } = data;
  const { capacity } = grid;
  const { page, pages, start } = getPage(links.length, capacity, anchor);
  const [direction, setDirection] = useState(1);
  const [added, setAdded] = useState<number>();
  const current = links.slice(start, start + capacity);
  const addLabel = t("添加网站", "Add site");

  function go(next: number) {
    next = clamp(next, 0, pages - 1);
    if (page === next) return;
    setDirection(next > page ? 1 : -1);
    setAnchor(next * capacity);
    setAdded(undefined);
  }

  function append(items: Link[]) {
    if (!items.length) return;
    setData({ ...data, links: [...links, ...items] });
    setDirection(1);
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

    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || pages < 2 || !owns(event.target))
        return;
      const el = event.target as Element;
      if (
        (el.closest(".Widget") && !root.current?.contains(el)) ||
        el.closest("textarea,select,input")
      )
        return;
      const now = performance.now();
      const sinceLast = now - lastWheel.current;
      lastWheel.current = now;
      // A trackpad fling emits many small events, including a long inertial tail.
      if (sinceLast < 120 && wheelLocked.current) return;
      if (sinceLast >= 120) {
        wheelDelta.current = 0;
        wheelLocked.current = false;
      }
      const delta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.deltaY;
      if (Math.sign(wheelDelta.current) !== Math.sign(delta))
        wheelDelta.current = 0;
      wheelDelta.current += event.deltaMode ? delta * 40 : delta;
      if (Math.abs(wheelDelta.current) < 28) return;
      wheelLocked.current = true;
      go(page + Math.sign(wheelDelta.current));
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
    };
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
    "--slide-from": direction * 16 + "%",
  } as React.CSSProperties;

  const firstDot = clamp(page - 3, 0, Math.max(0, pages - 7));
  const open = () => {
    setManaging(false);
    setPanel("library");
  };

  return (
    <>
      <div
        ref={root}
        className={[
          "Links",
          managing && "Links--manage",
          data.hideNames && "Links--noNames",
          panel !== null && "Links--panel",
        ]
          .filter(Boolean)
          .join(" ")}
        style={style}
        role="region"
        aria-label={t("快捷导航", "Quick links")}
        onTouchStart={(event) => {
          const point = event.touches[0];
          touch.current =
            event.touches.length === 1
              ? { x: point.clientX, y: point.clientY }
              : undefined;
        }}
        onTouchEnd={(event) => {
          if (!touch.current) return;
          const point = event.changedTouches[0];
          const dx = point.clientX - touch.current.x;
          if (
            Math.abs(dx) > 45 &&
            Math.abs(dx) > Math.abs(point.clientY - touch.current.y) * 1.5
          )
            go(page - Math.sign(dx));
          touch.current = undefined;
        }}
      >
        <div className="Links-stage">
          <div className="Links-grid" key={page}>
            {current.map((link, i) => {
              const index = start + i;
              return (
                <div
                  key={index + ":" + link.url}
                  className={[
                    "Links-cell",
                    dragOver === index && "is-target",
                    added !== undefined && index >= added && "is-new",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  draggable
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
            title={addLabel}
            aria-label={addLabel}
            onClick={open}
          >
            <Icon name="plus" />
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
