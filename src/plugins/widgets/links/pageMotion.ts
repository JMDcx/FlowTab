import { clamp } from "./layout";

export const pageAt = (index: number, total: number) =>
  ((index % total) + total) % total;

// A short deliberate flick is enough. A slow drag stays reversible until release.
export function shouldTurn(distance: number, width: number, speed: number) {
  const threshold = clamp(width * 0.15, 42, 142);
  return (
    Math.abs(distance) >= threshold ||
    (Math.abs(distance) >= 24 && speed * Math.sign(distance) > 0.55)
  );
}

// A macOS trackpad sends a stream of wheel events, including an inertial tail.
// Count a stroke once. A deliberate reversal can start the next stroke early.
export function createWheelIntent() {
  let last = -Infinity;
  let sum = 0;
  let locked = 0;
  let horizontal = false;
  return (x: number, y: number, time: number) => {
    const across = Math.abs(x) > Math.abs(y);
    const delta = across ? x : y;
    if (!delta) return 0;
    const gap = time - last;
    last = time;
    if (
      gap >= 145 ||
      (locked && delta * locked <= -6 && across === horizontal)
    ) {
      locked = 0;
      sum = 0;
    }
    if (locked) return 0;
    if (across !== horizontal || sum * delta < 0) sum = 0;
    horizontal = across;
    sum += delta;
    if (Math.abs(sum) < (horizontal ? 5 : 28)) return 0;
    locked = Math.sign(sum);
    return locked;
  };
}
