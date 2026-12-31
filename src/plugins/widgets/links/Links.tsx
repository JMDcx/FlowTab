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
import { isFolder, removeShortcut, type Source } from "./folders";
import { pageStarts, applyMove, replaceRoot, ungroup } from "./pageGroups";
import { tileOffset } from "./dragLayout";
import { edgeWidth, position, useShortcutDrag } from "./useShortcutDrag";
import ShortcutFolder from "./ShortcutFolder";
import { useDropMotion } from "./useDropMotion";
import { parseAddress } from "./catalog";
import { clamp } from "./layout";
import LinkDrawer, { Panel } from "./LinkDrawer";
import LinkTile, { shortcutName, ShortcutIcon } from "./LinkTile";
import { Props, defaultData, Link, Shortcut, Folder } from "./types";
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
  const tray = useRef<HTMLDivElement>(null);
  const [folder, setFolder] = useState<number>();
  const { links } = data;
  // A change in another tab can remove the currently open folder.
  useEffect(() => {
    if (folder !== undefined && (!links[folder] || !isFolder(links[folder]))) {
      setFolder(undefined);
      setPanel(null);
    }
  }, [links, folder]);
  const { capacity } = grid;
  const starts = React.useMemo(
    () => pageStarts(data, capacity),
    [data, capacity],
  );
  const activePage = starts.reduce((n, v, i) => (v <= anchor ? i : n), 0);
  const [added, setAdded] = useState<number>();
  const folderName = t("文件夹", "Folder");
  const addLabel = t("添加网站", "Add site");
  const snapshot = useDropMotion(root, tray, links, starts[activePage], folder);
  const { press, drag, ghost } = useShortcutDrag({
    root,
    tray,
    data,
    starts,
    page: activePage,
    grid,
    managing,
    folder,
    onManage: () => setManaging(true),
    onDrop: (from, to, opened) => {
      const next = applyMove(data, capacity, from, to, folderName);
      if (next.data !== data) {
        const landing = next.data.links[next.anchor];
        const item =
          to.kind === "inside" && isFolder(landing)
            ? landing.children[to.child]
            : landing;
        snapshot(
          ghost.current,
          item,
          to.kind === "merge" ? to.index : undefined,
        );
        setData(next.data);
      }
      setFolder(opened ? next.anchor : undefined);
      setAnchor(next.anchor);
      setAdded(undefined);
    },
  });
  const page = drag?.page ?? activePage;
  const pages =
    starts.length +
    Number(!!drag && (links.length > 1 || drag.from.child !== undefined));
  const start = starts[page] ?? links.length;
  const current = links.slice(start, starts[page + 1]);
  const openIndex = drag ? drag.tray : folder;
  const selected = openIndex !== undefined ? links[openIndex] : undefined;
  const opened = selected && isFolder(selected) ? selected : undefined;
  const preview = drag?.merge !== undefined ? links[drag.merge] : undefined;
  const merging: Folder | undefined =
    preview && drag && !isFolder(drag.item)
      ? {
          name: isFolder(preview) ? preview.name : folderName,
          children: [
            ...(isFolder(preview) ? preview.children : [preview]),
            drag.item,
          ],
        }
      : undefined;
  const displayFolder =
    drag?.tray !== undefined && preview
      ? isFolder(preview)
        ? preview
        : { name: folderName, children: [preview] }
      : opened;
  const navigate = useCallback(
    (next: number) => {
      setAnchor(starts[next] ?? 0);
      setAdded(undefined);
    },
    [starts],
  );
  const { track, neighbor, go } = usePageGestures(
    page,
    pages,
    !settings && !errors && panel === null && !drag && folder === undefined,
    navigate,
    managing,
  );

  function append(items: Link[]) {
    if (!items.length) return;
    setData({ ...data, links: [...links, ...items] });
    setAdded(links.length);
    setAnchor(links.length + items.length - 1);
  }

  function remove(index: number, child?: number) {
    const item = links[index];
    const target =
      child !== undefined && isFolder(item) ? item.children[child] : item;
    const label = shortcutName(target);
    if (isFolder(target)) {
      if (
        !window.confirm(
          t(
            "解散「" + label + "」并保留其中的网站？",
            "Ungroup “" + label + "” and keep its sites?",
          ),
        )
      )
        return;
      setData(ungroup(data, index));
      setFolder(undefined);
      setAnchor(index);
    } else {
      if (
        !window.confirm(
          t(
            "从导航中删除「" + label + "」？",
            "Remove “" + label + "” from your shortcuts?",
          ),
        )
      )
        return;
      if (child === undefined) {
        setData(replaceRoot(data, index, []));
        setAnchor(Math.max(0, Math.min(start, links.length - 2)));
        if (links.length === 1) setManaging(false);
      } else {
        const next = removeShortcut(links, { index, child });
        setData({ ...data, links: next });
        if (!isFolder(next[index])) setFolder(undefined);
      }
    }
    setAdded(undefined);
    setPanel(null);
  }

  useEffect(() => {
    if (!managing || panel !== null) return;
    function dismiss(event: PointerEvent) {
      if (
        !(event.target as Element).closest(
          ".LinkTile, .LinkTile-delete, .Links-controls, .Links-corner, .ShortcutFolder",
        )
      )
        setManaging(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [managing, panel]);

  useEffect(() => {
    if (settings || errors || panel !== null || drag || folder !== undefined)
      return;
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
        if (link && isFolder(link)) {
          setFolder(start + Number(event.key) - 1);
          return;
        }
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

  function renderTile(
    item: Shortcut,
    from: Source,
    local: number,
    cols: number,
    active = true,
  ) {
    const { index, child } = from;
    const inFolder = child !== undefined;
    let origin = -1;
    if (drag && active) {
      if (inFolder && drag.from.index === index) origin = drag.from.child ?? -1;
      if (!inFolder && drag.from.child === undefined && page === activePage)
        origin = drag.from.index - start;
    }
    const gap = inFolder ? drag?.childGap : drag?.gap;
    const target = active && !inFolder && drag?.merge === index;
    const offset =
      active && drag ? tileOffset(local, origin, gap, cols) : undefined;
    const overflow =
      active &&
      drag &&
      !inFolder &&
      gap !== undefined &&
      origin === -1 &&
      local === capacity - 1;
    return (
      <div
        key={local + ":" + (isFolder(item) ? "folder" : item.url)}
        className={[
          "Links-cell",
          target && "is-target",
          active &&
            !inFolder &&
            added !== undefined &&
            index >= added &&
            !drag &&
            "is-new",
        ]
          .filter(Boolean)
          .join(" ")}
        style={
          overflow ||
          (!active &&
            drag?.from.index === index &&
            drag.from.child === undefined)
            ? { opacity: 0 }
            : offset
        }
      >
        <LinkTile
          link={target && merging ? merging : item}
          radius={data.iconRadius ?? 50}
          managing={managing && !target}
          openInNewTab={data.linkOpenStyle}
          onPress={(e) => press(e, from, item)}
          onManage={() => setManaging(true)}
          onEdit={() =>
            isFolder(item) ? setFolder(index) : setPanel(child ?? index)
          }
          onDelete={() => remove(index, child)}
        />
      </div>
    );
  }

  function renderPage(n: number, side = 0) {
    const active = side === 0;
    const first = starts[n] ?? links.length;
    const items = active ? current : links.slice(first, starts[n + 1]);
    const sliding = drag?.previous !== undefined;
    const direction = page > (drag?.previous ?? page) ? 1 : -1;
    return (
      <div
        key={n}
        className={
          "Links-page" +
          (sliding ? (active ? " is-entering" : " is-leaving") : "")
        }
        aria-hidden={!active || undefined}
        ref={(el) => {
          if (el) el.inert = !active;
        }}
        style={
          {
            ...(active || sliding ? {} : { left: side * 100 + "%" }),
            "--travel": direction * 100 + "%",
          } as React.CSSProperties
        }
      >
        <div className="Links-grid" data-start={first}>
          {items.map((item, i) =>
            renderTile(item, { index: first + i }, i, grid.columns, active),
          )}
          {active && drag && !items.length && (
            <span className="Links-dropSlot" aria-hidden="true">
              <Icon name="plus" />
            </span>
          )}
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
          drag && "Links--sorting",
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
              {!drag && neighbor && renderPage(neighbor.page, neighbor.side)}
              {drag?.previous !== undefined && renderPage(drag.previous, 1)}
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
                  data-page={n}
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
      {drag &&
        createPortal(
          <>
            {!!drag.edge && (
              <div
                style={{ width: edgeWidth(grid) }}
                className={"Links-edge " + (drag.edge === 1 ? "right" : "left")}
                aria-hidden="true"
              >
                <Icon
                  name={drag.edge === 1 ? "chevron-right" : "chevron-left"}
                />
              </div>
            )}
            <div
              ref={ghost}
              className={
                "Links-ghost" +
                (merging && drag.tray === undefined ? " is-merging" : "")
              }
              aria-hidden="true"
              style={{ fontSize: drag.size, transform: position(drag) }}
            >
              <ShortcutIcon item={drag.item} radius={data.iconRadius ?? 50} />
              {!data.hideNames && (
                <span
                  className="Links-ghostLabel"
                  style={{ fontSize: grid.font }}
                >
                  {shortcutName(drag.item)}
                </span>
              )}
            </div>
          </>,
          document.body,
        )}
      {displayFolder && openIndex !== undefined && panel === null && (
        <ShortcutFolder
          tray={tray}
          folder={displayFolder}
          style={style}
          preview={!!drag}
          hideNames={data.hideNames}
          managing={managing}
          onClose={() => setFolder(undefined)}
          onManage={() => setManaging(!managing)}
          onRename={(name) =>
            setData(replaceRoot(data, openIndex, [{ ...displayFolder, name }]))
          }
          onUngroup={() => remove(openIndex)}
          renderChild={(item, child, cols) =>
            renderTile(item, { index: openIndex, child }, child, cols)
          }
        />
      )}
      {!drag &&
        folder === undefined &&
        !settings &&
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
          data={opened ? { ...data, links: opened.children } : data}
          setData={(next) => {
            if (opened && folder !== undefined) {
              setData(
                replaceRoot(data, folder, [
                  { ...opened, children: next.links as Link[] },
                ]),
              );
            } else setData(next);
          }}
          onAdd={append}
          onDelete={(index) =>
            folder !== undefined ? remove(folder, index) : remove(index)
          }
          onClose={() => setPanel(null)}
        />
      )}
    </>
  );
};

export default Links;
