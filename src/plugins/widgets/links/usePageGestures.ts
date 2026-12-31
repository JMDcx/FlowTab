import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { clamp } from "./layout";
import { createWheelIntent, pageAt, shouldTurn } from "./pageMotion";

type Neighbor = { page: number; side: number };
type Drag = {
  id: number;
  x: number;
  y: number;
  width: number;
  offset: number;
  lastTime: number;
  speed: number;
  moving: boolean;
};

export function usePageGestures(
  page: number,
  pages: number,
  enabled: boolean,
  onNavigate: (next: number) => void,
  managing: boolean,
) {
  const track = useRef<HTMLDivElement>(null);
  const [neighbor, setNeighbor] = useState<Neighbor>();
  const jump = useRef<(next: number) => void>(() => {});
  const wheel = useRef(createWheelIntent());

  useLayoutEffect(() => {
    const strip = track.current!;
    const root = strip.closest(".Links")!;
    if (!enabled || pages < 2) return;
    let drag: Drag | undefined;
    let preview: Neighbor | undefined;
    let motion: Animation | undefined;

    function owns(target: EventTarget | null) {
      if (
        !(target instanceof Element) ||
        document.querySelector(
          "dialog[open], .Modal-container, .ShortcutFolder",
        )
      )
        return false;
      if (
        target.closest(
          "textarea, input, select, [contenteditable=true], .Overlay, .Links-corner",
        )
      )
        return false;
      if (target.closest(".Widget") && !root.contains(target)) return false;
      return (
        (target.closest(".Links") ?? document.querySelector(".Links")) === root
      );
    }

    // Mount at most one adjacent page, and keep it mounted when it becomes active.
    function reveal(next: number, side: number) {
      if (preview?.side === side && preview.page === next) return;
      preview = { page: next, side };
      flushSync(() => setNeighbor(preview));
    }

    function releasePointer() {
      if (drag && strip.hasPointerCapture(drag.id))
        strip.releasePointerCapture(drag.id);
      drag = undefined;
      strip.classList.remove("is-dragging");
    }

    function clear() {
      releasePointer();
      motion?.cancel();
      motion = undefined;
      strip.style.removeProperty("transform");
      strip.removeAttribute("data-sliding");
      preview = undefined;
    }

    function settle(next: number, side: number, offset = 0) {
      const moving = next !== page;
      const finish = () => {
        clear();
        flushSync(() => {
          setNeighbor(undefined);
          if (moving) onNavigate(next);
        });
      };
      if (matchMedia("(prefers-reduced-motion: reduce)").matches)
        return finish();
      if (moving) reveal(next, side);
      strip.dataset.sliding = "";
      const remaining = 1 - Math.abs(offset) / strip.offsetWidth;
      motion = strip.animate(
        [
          { transform: "translate3d(" + offset + "px,0,0)" },
          { transform: "translate3d(" + (moving ? -side * 100 : 0) + "%,0,0)" },
        ],
        {
          duration: !moving ? 185 : offset ? 150 + 155 * remaining : 300,
          easing: offset
            ? "cubic-bezier(.22,.72,.18,1)"
            : "cubic-bezier(.4,0,.52,1)",
          fill: "forwards",
        },
      );
      const animation = motion;
      animation.onfinish = () => {
        if (animation === motion) finish();
      };
    }

    function go(index: number) {
      if (motion || drag || index === page) return;
      settle(pageAt(index, pages), Math.sign(index - page));
    }
    jump.current = go;

    function onWheel(event: WheelEvent) {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.defaultPrevented ||
        !owns(event.target)
      )
        return;
      const factor = event.deltaMode ? 40 : 1;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) && event.cancelable)
        event.preventDefault();
      const step = wheel.current(
        event.deltaX * factor,
        event.deltaY * factor,
        performance.now(),
      );
      if (step) go(page + step);
    }

    function down(event: PointerEvent) {
      if (
        motion ||
        drag ||
        !event.isPrimary ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        !owns(event.target)
      )
        return;
      const el = event.target as Element;
      // A touch swipe can begin on a shortcut outside editing mode.
      if (
        el.closest("button, a, .Links-controls") &&
        !(event.pointerType === "touch" && el.closest(".LinkTile") && !managing)
      )
        return;
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        width: strip.offsetWidth,
        offset: 0,
        lastTime: performance.now(),
        speed: 0,
        moving: false,
      };
      if (event.pointerType === "mouse") event.preventDefault();
    }

    function move(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = clamp(event.clientX - drag.x, -drag.width, drag.width);
      if (!drag.moving) {
        const dy = Math.abs(event.clientY - drag.y);
        if (Math.abs(dx) < 5 && dy < 5) return;
        if (dy > Math.abs(dx)) return releasePointer();
        strip.setPointerCapture(event.pointerId);
        strip.classList.add("is-dragging");
        drag.moving = true;
      }
      const now = performance.now();
      const elapsed = now - drag.lastTime;
      if (elapsed > 0) drag.speed = (dx - drag.offset) / elapsed;
      drag.lastTime = now;
      drag.offset = dx;
      const side = dx < 0 ? 1 : -1;
      reveal(pageAt(page + side, pages), side);
      // Pointer movement only updates the compositor, never the React grid.
      strip.style.transform = "translate3d(" + dx + "px,0,0)";
    }

    function up(event: PointerEvent) {
      if (!drag || drag.id !== event.pointerId) return;
      const { moving, width, offset, speed, lastTime } = drag;
      releasePointer();
      if (!moving) return;
      const side = offset < 0 ? 1 : -1;
      const turn = shouldTurn(
        offset,
        width,
        performance.now() - lastTime < 75 ? speed : 0,
      );
      settle(turn ? pageAt(page + side, pages) : page, side, offset);
    }

    function cancel() {
      if (!drag && !motion && !preview) return;
      clear();
      setNeighbor(undefined);
    }
    function lost(event: PointerEvent) {
      if (drag?.id === event.pointerId) cancel();
    }

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", lost);
    strip.addEventListener("lostpointercapture", lost);
    window.addEventListener("blur", cancel);
    window.addEventListener("resize", cancel);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", lost);
      strip.removeEventListener("lostpointercapture", lost);
      window.removeEventListener("blur", cancel);
      window.removeEventListener("resize", cancel);
      jump.current = () => {};
      cancel();
    };
  }, [enabled, page, pages, onNavigate, managing]);

  return { track, neighbor, go: (index: number) => jump.current(index) };
}
