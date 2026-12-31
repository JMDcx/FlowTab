import {
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as Press,
  type RefObject,
} from "react";
import { clamp, getGrid } from "./layout";
import { isFolder, type Destination, type Source } from "./folders";
import type { Data, Shortcut } from "./types";
import { locateSlot, previewSlot } from "./dragLayout";

type Drop = Destination & { page?: number };
type Frame = {
  item: Shortcut;
  from: Source;
  page: number;
  edge?: number;
  gap?: number;
  merge?: number;
  tray?: number;
  childGap?: number;
  previous?: number;
  x: number;
  y: number;
  size: number;
};
type Options = {
  root: RefObject<HTMLDivElement>;
  tray: RefObject<HTMLDivElement>;
  grid: ReturnType<typeof getGrid>;
  data: Data;
  starts: number[];
  page: number;
  managing: boolean;
  folder?: number;
  onManage: () => void;
  onDrop: (from: Source, to: Drop, opened: boolean) => void;
};

export function edgeWidth(grid: Options["grid"]) {
  return Math.min(
    innerWidth * 0.1,
    150,
    Math.max(14, (innerWidth - grid.pitchX * grid.columns) / 2),
  );
}

export function useShortcutDrag({
  root,
  tray,
  grid,
  data,
  starts,
  page,
  managing,
  folder,
  onManage,
  onDrop,
}: Options) {
  const [drag, setDrag] = useState<Frame>();
  const ghost = useRef<HTMLDivElement>(null);
  const cancel = useRef<() => void>();
  // Never commit a stale index if another tab or a JSON import replaced the list.
  useLayoutEffect(() => () => cancel.current?.(), [data.links, grid.capacity]);

  function press(event: Press<HTMLElement>, from: Source, item: Shortcut) {
    if (
      cancel.current ||
      !event.isPrimary ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    const { clientX: startX, clientY: startY, pointerId, pointerType } = event;
    const target = event.currentTarget;
    const rect = target
      .querySelector(".LinkTile-circle")!
      .getBoundingClientRect();
    const touch = pointerType === "touch";
    const { links } = data;
    const { columns, capacity, icon, pitchY } = grid;
    const origin = from.index - starts[page];
    // Page transitions translate the track. Use its original resting geometry.
    const bounds = root
      .current!.querySelector<HTMLElement>(
        ".Links-page:not([aria-hidden]) .Links-grid",
      )!
      .getBoundingClientRect();
    const margin = edgeWidth(grid);
    const frame: Frame = {
      item,
      from,
      page,
      tray: folder,
      x: startX,
      y: startY,
      size: rect.width,
    };
    let moving = false,
      held = false;
    let destination: Drop | undefined;
    let hover: number | undefined;
    let delay: number | undefined;
    let expand: number | undefined;
    let turn: number | undefined;
    let finishSlide: number | undefined;
    let leave: number | undefined;
    let scrollFrame = 0;
    let springPoint: { x: number; y: number } | undefined;
    let gapTimer: number | undefined;
    let gapCandidate: number | undefined;
    const capture = document.documentElement;
    const pressTimer = window.setTimeout(() => {
      if (moving || managing) return;
      held = true;
      onManage();
    }, 460);

    // Move the floating icon on the compositor. A stationary grid does not
    // need to render again for every pointer sample (up to 120 Hz on macOS).
    let drawn: Frame | undefined;
    function paint() {
      if (
        drawn &&
        frame.gap === drawn.gap &&
        frame.childGap === drawn.childGap &&
        frame.page === drawn.page &&
        frame.merge === drawn.merge &&
        frame.tray === drawn.tray &&
        frame.edge === drawn.edge &&
        frame.previous === drawn.previous &&
        ghost.current
      )
        return;
      drawn = { ...frame };
      setDrag(drawn);
    }
    function resetHover() {
      clearTimeout(delay);
      clearTimeout(expand);
      hover = undefined;
      frame.merge = undefined;
    }
    function clearGap() {
      clearTimeout(gapTimer);
      gapCandidate = undefined;
    }
    function scheduleGap(gap: number) {
      if (gapCandidate === gap) return;
      clearGap();
      gapCandidate = gap;
      gapTimer = window.setTimeout(() => {
        frame.gap = gap;
        paint();
      }, 90);
    }

    function edgeAt(x: number) {
      // Keep the entire first and last icon usable in narrow windows.
      if (x < margin && frame.page > 0) return -1;
      if (
        x > innerWidth - margin &&
        frame.page < starts.length &&
        (frame.page < starts.length - 1 ||
          from.child !== undefined ||
          links.length - starts[page] > 1 ||
          frame.page !== page)
      )
        return 1;
      return 0;
    }
    function onEdge(side: number) {
      if (side === frame.edge) return;
      clearTimeout(turn);
      frame.edge = side;
      if (!side) return;
      clearGap();
      resetHover();
      if (frame.page === page)
        destination =
          from.child === undefined
            ? undefined
            : { kind: "insert", page, index: origin + 1 };
      const flip = () => {
        const next = frame.page + side;
        if (next < 0 || next > starts.length) return;
        frame.previous = frame.page;
        clearTimeout(finishSlide);
        finishSlide = window.setTimeout(() => {
          frame.previous = undefined;
          paint();
        }, 255);
        frame.page = next;
        frame.gap = undefined;
        destination = { kind: "insert", index: 0, page: next };
        if (next === page && from.child === undefined) destination = undefined;
        paint();
        // Require a second, more deliberate hold to cross another page.
        if (edgeAt(frame.x) === side) turn = window.setTimeout(flip, 950);
      };
      turn = window.setTimeout(flip, 335);
    }
    function exitTray() {
      clearTimeout(leave);
      leave = undefined;
      frame.tray = undefined;
      frame.childGap = undefined;
      resetHover();
      destination = undefined;
      update();
    }
    function overTray(x: number, y: number) {
      cancelAnimationFrame(scrollFrame);
      const pane = tray.current;
      if (frame.tray === undefined || !pane) return false;
      const box = pane.getBoundingClientRect();
      if (
        x < box.left - 12 ||
        x > box.right + 12 ||
        y < box.top - 12 ||
        y > box.bottom + 12
      ) {
        // A folder in an outer row can spring open away from the pointer.
        // Ignore tiny movements until the user moves away from that icon.
        if (
          springPoint &&
          Math.hypot(x - springPoint.x, y - springPoint.y) < 18
        )
          return true;
        if (leave === undefined) leave = window.setTimeout(exitTray, 240);
        return true;
      }
      springPoint = undefined;
      clearTimeout(leave);
      leave = undefined;
      if (frame.tray === folder && from.child !== undefined) {
        // Pointer capture prevents native scrolling while sorting long folders.
        const step = y < box.top + 28 ? -6 : y > box.bottom - 28 ? 6 : 0;
        if (step)
          scrollFrame = requestAnimationFrame(() => {
            const before = pane.scrollTop;
            pane.scrollTop += step;
            if (before !== pane.scrollTop) update();
          });
        const list = pane.querySelector<HTMLElement>(".ShortcutFolder-grid")!;
        const cells = Array.from(list.children);
        const first = cells[0].getBoundingClientRect();
        const bounds = list.getBoundingClientRect();
        const cols = Math.round(bounds.width / first.width);
        const i = locateSlot(
          bounds,
          x,
          y,
          cols,
          first.height,
          rect.width,
          Math.ceil(cells.length / cols),
        ).index;
        const child = Math.min(cells.length - 1, i);
        destination = { kind: "inside", index: from.index, child };
        frame.childGap = child;
      }
      return true;
    }
    function update() {
      const { x, y } = frame;
      if (overTray(x, y)) {
        paint();
        return;
      }
      const side = edgeAt(x);
      onEdge(side);
      if (side) {
        paint();
        return;
      }
      const dot = document
        .elementFromPoint(x, y)
        ?.closest<HTMLElement>(".Links-dot");
      if (dot && root.current?.contains(dot)) {
        clearGap();
        resetHover();
        destination = {
          kind: "insert",
          index: 0,
          page: Number(dot.dataset.page),
        };
        frame.gap = undefined;
        paint();
        return;
      }
      const first = starts[frame.page] ?? links.length;
      const count = (starts[frame.page + 1] ?? links.length) - first;
      const source =
        frame.page === page && from.child === undefined ? origin : -1;
      const max = count - Number(source >= 0);
      const hit = locateSlot(bounds, x, y, columns, pitchY, icon, grid.rows);
      const outside =
        x < bounds.left - 20 ||
        x > bounds.right + 20 ||
        y < bounds.top - 26 ||
        y > bounds.bottom + 12;
      if (outside) {
        clearGap();
        resetHover();
        frame.gap = undefined;
        if (frame.page !== page)
          destination = {
            kind: "insert",
            page: frame.page,
            index: Math.min(max, capacity - 1),
          };
        else if (from.child !== undefined)
          destination = { kind: "insert", page, index: origin + 1 };
        else destination = undefined;
        paint();
        return;
      }
      const gap = frame.gap ?? (source >= 0 ? source : count);
      let slot = hit.index;
      if (frame.gap !== undefined) {
        slot = links
          .slice(first, first + count)
          .findIndex(
            (_, i) => i !== source && previewSlot(i, source, gap) === hit.index,
          );
      }
      const targetIndex = first + slot;
      const canMerge =
        hit.center &&
        slot >= 0 &&
        slot < count &&
        !isFolder(item) &&
        targetIndex !== from.index;
      const between = hit.boundary - Number(gap < hit.boundary);
      const insert = clamp(
        hit.center || Math.abs(hit.dy) > icon * 0.41 ? hit.index : between,
        0,
        Math.min(max, capacity - 1),
      );
      destination = { kind: "insert", page: frame.page, index: insert };
      if (canMerge) {
        clearGap();
        if (hover !== targetIndex) {
          resetHover();
          hover = targetIndex;
          delay = window.setTimeout(() => {
            frame.merge = targetIndex;
            destination = { kind: "merge", index: targetIndex };
            paint();
          }, 290);
          expand = window.setTimeout(() => {
            frame.tray = targetIndex;
            springPoint = { x: frame.x, y: frame.y };
            paint();
          }, 720);
        }
        if (frame.merge !== undefined)
          destination = { kind: "merge", index: frame.merge };
      } else {
        resetHover();
        scheduleGap(insert);
      }
      paint();
    }

    function move(e: PointerEvent) {
      if (e.pointerId !== pointerId) return;
      if (!moving) {
        if (Math.hypot(e.clientX - startX, e.clientY - startY) < 5) return;
        clearTimeout(pressTimer);
        if (touch && !managing && !held && folder === undefined) {
          stop();
          return;
        }
        moving = true;
        capture.setPointerCapture(pointerId);
        capture.classList.add("is-sorting-shortcuts");
      }
      e.preventDefault();
      frame.x = e.clientX;
      frame.y = e.clientY;
      if (ghost.current) ghost.current.style.transform = position(frame);
      update();
    }
    function stop() {
      cancelAnimationFrame(scrollFrame);
      clearTimeout(pressTimer);
      clearTimeout(finishSlide);
      clearTimeout(turn);
      clearTimeout(leave);
      clearGap();
      resetHover();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", lost);
      capture.removeEventListener("lostpointercapture", lost);
      window.removeEventListener("blur", stop);
      window.removeEventListener("resize", stop);
      window.removeEventListener("keydown", key, true);
      cancel.current = undefined;
      if (moving) {
        if (capture.hasPointerCapture(pointerId))
          capture.releasePointerCapture(pointerId);
        capture.classList.remove("is-sorting-shortcuts");
        setDrag(undefined);
      }
    }
    function release(e: PointerEvent) {
      if (e.pointerId !== pointerId) return;
      // The delay only prevents the tray from closing on a passing gesture.
      // A quick drop outside is already an explicit request to move out.
      if (moving && leave !== undefined) exitTray();
      const opened = frame.tray !== undefined;
      stop();
      if (!moving && !held) return;
      // Suppress only the compatibility click produced by this pointerup.
      const swallow = (evt: MouseEvent) => {
        evt.preventDefault();
        evt.stopPropagation();
      };
      window.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(
        () => window.removeEventListener("click", swallow, true),
        0,
      );
      if (moving && destination) onDrop(from, destination, opened);
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        stop();
      } else if (moving) e.stopPropagation();
    }
    function lost(e: PointerEvent) {
      if (e.pointerId === pointerId) stop();
    }
    cancel.current = stop;
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", lost);
    capture.addEventListener("lostpointercapture", lost);
    window.addEventListener("blur", stop);
    window.addEventListener("resize", stop);
    window.addEventListener("keydown", key, true);
  }
  return { press, drag, ghost };
}

export function position({ x, y, size }: Frame) {
  return "translate3d(" + (x - size / 2) + "px," + (y - size / 2) + "px,0)";
}
