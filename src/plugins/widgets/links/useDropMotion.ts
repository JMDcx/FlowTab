import { useLayoutEffect, useRef, type RefObject } from "react";
import type { Shortcut } from "./types";
import { isFolder } from "./folders";

// Read the actual in-flight positions, including any unfinished gap animation.
// Keep object identity rather than URL as users may have duplicate shortcuts.
export function useDropMotion(
  root: RefObject<HTMLDivElement>,
  tray: RefObject<HTMLDivElement>,
  links: Shortcut[],
  start: number,
  folder?: number,
) {
  const previous = useRef<Map<Shortcut, DOMRect>>();
  function visit(
    items: Shortcut[],
    fn: (item: Shortcut, icon: HTMLElement) => void,
  ) {
    const grid = root.current?.querySelector<HTMLElement>(
      ".Links-page:not([aria-hidden]) .Links-grid",
    );
    if (!grid) return;
    const index = Number(grid.dataset.start);
    grid
      .querySelectorAll<HTMLElement>(".Links-cell .LinkTile-circle")
      .forEach((icon, i) => {
        if (items[index + i]) fn(items[index + i], icon);
      });
    const active = folder === undefined ? undefined : items[folder];
    if (active && isFolder(active))
      tray.current
        ?.querySelectorAll<HTMLElement>(".LinkTile-circle")
        .forEach((icon, i) => {
          if (active.children[i]) fn(active.children[i], icon);
        });
  }
  useLayoutEffect(() => {
    const before = previous.current;
    if (!before) return;
    previous.current = undefined;
    visit(links, (item, icon) => {
      const rect = before.get(item);
      if (!rect) return;
      const now = icon.getBoundingClientRect();
      const dx = rect.x + rect.width / 2 - now.x - now.width / 2;
      const dy = rect.y + rect.height / 2 - now.y - now.height / 2;
      if (Math.hypot(dx, dy) < 2 || !now.width) return;
      icon.parentElement?.animate(
        [
          {
            translate: dx + "px " + dy + "px",
            scale: String(rect.width / now.width),
          },
          { translate: "0 0", scale: "1" },
        ],
        { duration: 205, easing: "cubic-bezier(.18,.74,.24,1)" },
      );
    });
  }, [links, start, folder]);
  return (
    ghost: HTMLElement | null,
    landing: Shortcut,
    targetIndex?: number,
  ) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const before = new Map<Shortcut, DOMRect>();
    visit(links, (item, icon) =>
      before.set(item, icon.getBoundingClientRect()),
    );
    const origin =
      targetIndex === undefined
        ? ghost?.getBoundingClientRect()
        : before.get(links[targetIndex]);
    if (origin) before.set(landing, origin);
    previous.current = before;
  };
}
