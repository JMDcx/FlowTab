import { useLayoutEffect, useState, RefObject } from "react";
import type { Data } from "./types";
import { getGrid } from "./layout";

export function useGrid(root: RefObject<HTMLDivElement>, data: Data) {
  const [viewport, setViewport] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
    reserved: 0,
  });

  useLayoutEffect(() => {
    const element = root.current!;
    const slot = element.closest(".Slot");
    function measure() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      // Measure the clock, search and other widgets in the same slot. A change
      // in this grid's own height must not feed back into its next size.
      let reserved = 0;
      if (slot) {
        const grids = Array.from(slot.querySelectorAll(".Links"));
        const occupied =
          slot.getBoundingClientRect().height -
          grids.reduce(
            (sum, grid) => sum + grid.getBoundingClientRect().height,
            0,
          );
        const edge = slot.matches(
          ".topCentre,.topLeft,.topRight,.bottomCentre,.bottomLeft,.bottomRight",
        )
          ? 32
          : 0;
        reserved = Math.max(
          0,
          Math.round(height - (height - occupied - edge) / grids.length),
        );
      }
      setViewport((last) =>
        last.width === width &&
        last.height === height &&
        last.reserved === reserved
          ? last
          : { width, height, reserved },
      );
    }
    const observer = new ResizeObserver(measure);
    if (slot) observer.observe(slot);
    window.addEventListener("resize", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [root]);

  return getGrid(viewport.width, viewport.height, viewport.reserved, data);
}
