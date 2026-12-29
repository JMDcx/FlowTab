import { createWheelIntent, pageAt, shouldTurn } from "./pageMotion";

describe("page gestures", () => {
  it("wraps either way, including the two-page case", () => {
    expect(pageAt(-1, 4)).toBe(3);
    expect(pageAt(4, 4)).toBe(0);
    expect(pageAt(-1, 2)).toBe(1);
    expect(pageAt(2, 2)).toBe(0);
  });

  it("snaps short drags back, commits long drags and respects a reversed flick", () => {
    expect(shouldTurn(80, 1124, 0)).toBe(false);
    expect(shouldTurn(-160, 1124, 0)).toBe(true);
    expect(shouldTurn(80, 370, 0)).toBe(true);
    expect(shouldTurn(38, 1124, 1)).toBe(true);
    expect(shouldTurn(38, 1124, -1)).toBe(false);
    expect(shouldTurn(-10, 1124, -1)).toBe(false);
  });

  it("allows a light horizontal stroke and ignores all of its inertia", () => {
    const wheel = createWheelIntent();
    expect(wheel(2, 1, 0)).toBe(0);
    expect(wheel(3, 1, 12)).toBe(1);
    for (let n = 1; n < 32; n++) expect(wheel(32 - n, 0, 12 + n * 17)).toBe(0);
    expect(wheel(7, 1, 820)).toBe(1);
  });

  it("recognizes reversals and separates horizontal strokes from vertical scrolling", () => {
    const wheel = createWheelIntent();
    expect(wheel(20, 0, 0)).toBe(1);
    expect(wheel(-1, 0, 45)).toBe(0);
    expect(wheel(-12, 0, 110)).toBe(-1);
    expect(wheel(0, -15, 360)).toBe(0);
    expect(wheel(3, 1, 380)).toBe(0);
    expect(wheel(0, -17, 400)).toBe(0);
    expect(wheel(0, -35, 420)).toBe(-1);
  });
});
