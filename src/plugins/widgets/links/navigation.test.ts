import {
  asLink,
  favorites,
  matchSite,
  missingSites,
  parseAddress,
  sites,
} from "./catalog";
import { iconOptions, remoteIcons } from "./icons";
import { getGrid, getPage } from "./layout";
import { defaultData } from "./types";

describe("navigation layout", () => {
  it("fits the measured desktop grid and grows on a larger display", () => {
    const grid = getGrid(1344, 730, 201, {});
    expect(grid).toMatchObject({
      columns: 6,
      rows: 3,
      capacity: 18,
      icon: 88,
      pitchX: 144,
    });
    expect(grid.pitchY).toBeCloseTo(138.335);
    expect(getGrid(1920, 1080, 280, {}).icon).toBeGreaterThan(grid.icon);
  });
  it("uses screen width and height together without changing the saved layout", () => {
    const data = { rows: 3, columns: 6 };
    expect(getGrid(390, 844, 215, data)).toMatchObject({
      columns: 3,
      rows: 3,
      capacity: 9,
    });
    expect(getGrid(1200, 350, 110, data).rows).toBeLessThan(3);
    expect(getGrid(1344, 730, 201, data).capacity).toEqual(18);
    expect(getGrid(1344, 730, 201, { columns: 4, rows: 2 }).capacity).toEqual(
      8,
    );
  });
  it("never creates an empty page for add or delete and anchors on resize", () => {
    expect(getPage(0, 18, 0)).toEqual({ pages: 1, page: 0, start: 0 });
    expect(getPage(18, 18, 18)).toEqual({ pages: 1, page: 0, start: 0 });
    expect(getPage(19, 18, 18)).toEqual({ pages: 2, page: 1, start: 18 });
    expect(getPage(19, 9, 18)).toEqual({ pages: 3, page: 2, start: 18 });
    expect(getPage(120, 18, 119)).toEqual({ pages: 7, page: 6, start: 108 });
  });
});

describe("shortcut catalog and icon resolution", () => {
  it("resolves all presets offline and seeds exactly one desktop page", () => {
    expect(defaultData.links).toHaveLength(18);
    expect(new Set(sites.map((s) => s.url)).size).toBe(sites.length);
    sites.forEach((site) => {
      expect(matchSite(new URL(site.url))?.icon).toEqual(site.icon);
      expect(iconOptions(asLink(site))[0]?.src).toEqual(
        "/sites/" + site.icon + ".svg",
      );
    });
  });
  it("finds the most specific domain on existing links and ignores lookalike hosts", () => {
    expect(matchSite(parseAddress("mail.google.com/mail/u/0"))?.name).toBe(
      "Gmail",
    );
    expect(
      matchSite(parseAddress("https://www.github.com/team/project"))?.name,
    ).toBe("GitHub");
    expect(matchSite(parseAddress("notgithub.com"))).toBeUndefined();
    expect(matchSite(parseAddress("github.com.unrelated.org"))).toBeUndefined();
  });
  it("adds only missing sites and keeps deep links", () => {
    const links = [
      { url: "http://google.com" },
      { url: "https://github.com/demo/repo" },
    ];
    const missing = missingSites(links, favorites);
    expect(missing).toHaveLength(17);
    expect(missing.map((s) => s.name)).toContain("GitHub");
    expect(links).toHaveLength(2);
    expect(missingSites(defaultData.links, favorites)).toHaveLength(0);
  });
  it("uses a manually selected offline icon on a different domain", () => {
    const options = iconOptions({
      url: "http://myserver.local/",
      iconSource: "library",
      iconBrand: "github",
    });
    expect(options.map((icon) => icon.src)).toEqual(["/sites/github.svg"]);
    expect(
      iconOptions({
        url: "http://myserver.local/",
        iconSource: "library",
        iconBrand: "../invalid",
      }),
    ).toEqual([]);
  });
  it("honors legacy uploads and explicit text icons", () => {
    const link = {
      customIcon: "data:image/png;base64,abc",
      url: "https://github.com",
    };
    expect(iconOptions(link)[0].src).toEqual(link.customIcon);
    expect(iconOptions({ ...link, iconSource: "text" })).toEqual([]);
    expect(iconOptions({ ...link, iconSource: "auto" })[0].src).toEqual(
      "/sites/github.svg",
    );
  });
  it("does not forward local names, ports, paths or queries", () => {
    for (const url of [
      "http://localhost",
      "http://192.168.1.9",
      "https://[::1]/",
      "https://files.lan",
      "http://home.local",
      "http://nas",
      "https://example.com:1234",
    ]) {
      expect(remoteIcons(new URL(url))).toEqual({});
    }
    const options = iconOptions({
      url: "https://flowtab-sample.org/path?query=secret",
    });
    expect(options.length).toBeGreaterThan(1);
    options.forEach((icon) =>
      expect(icon.src).not.toMatch(/path|query|secret/),
    );
  });
  it("accepts bare domains and rejects executable or malformed addresses", () => {
    expect(parseAddress("github.com/org/repo")?.href).toEqual(
      "https://github.com/org/repo",
    );
    expect(parseAddress("localhost:8080")?.port).toBe("8080");
    for (const input of [
      "",
      "http://",
      "a broken url",
      "javascript:alert(1)",
      "data:text/html,invalid",
      "ftp://example.org",
      "https://name:pass@domain.com/",
    ])
      expect(parseAddress(input)).toBeUndefined();
  });
});
