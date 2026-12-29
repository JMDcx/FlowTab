import tlds from "tlds";
import { displayName, matchSite, parseAddress, sites } from "./catalog";
import type { IconSource, Link } from "./types";

export type RemoteSource = "touch" | "favicon" | "google" | "duck";

const publicSuffixes = new Set(tlds);
export function remoteIcons(url: URL): Partial<Record<RemoteSource, string>> {
  const host = url.hostname.replace(/\.$/, "");
  // Never send private hostnames, IPs, ports or link paths to a favicon service.
  if (
    url.port ||
    !host.includes(".") ||
    !publicSuffixes.has(host.slice(host.lastIndexOf(".") + 1)) ||
    host.endsWith(".arpa") ||
    host.endsWith(".onion")
  )
    return {};
  return {
    touch: "https://" + host + "/apple-touch-icon.png",
    favicon: "https://" + host + "/favicon.ico",
    google:
      "https://www.google.com/s2/favicons?sz=256&domain=" +
      encodeURIComponent(host),
    duck: "https://icons.duckduckgo.com/ip3/" + host + ".ico",
  };
}

export function sourceFor(link: Link): IconSource {
  return link.iconSource ?? (link.customIcon ? "upload" : "auto");
}

export function iconOptions(link: Link) {
  const url = parseAddress(link.url);
  const selected = sourceFor(link);
  const picked =
    selected === "library"
      ? sites.find((site) => site.icon === link.iconBrand)
      : undefined;
  const site = picked ?? matchSite(url);
  const remote = url ? remoteIcons(url) : {};
  const choices = [];
  if (selected === "text") return [];
  if (selected === "upload" && link.customIcon) {
    choices.push({
      src: link.customIcon,
      background: "transparent",
      scale: 100,
      cover: true,
    });
  } else if (
    selected !== "auto" &&
    selected !== "upload" &&
    selected !== "library" &&
    remote[selected]
  ) {
    choices.push({ src: remote[selected]!, background: "#fff", scale: 76 });
  }
  if (site) {
    choices.push({
      src: "/sites/" + site.icon + ".svg",
      background: site.background,
      scale: site.scale,
    });
  } else {
    for (const key of ["touch", "favicon", "google", "duck"] as const) {
      if (remote[key] && key !== selected)
        choices.push({ src: remote[key]!, background: "#fff", scale: 76 });
    }
  }
  return choices;
}

export function initials(link: Link) {
  const label = displayName(link)
    .replace(/^www\./, "")
    .trim();
  return Array.from(link.iconText?.trim() || label || "?")
    .slice(0, 2)
    .join("");
}

export const colors = [
  "#ef4839",
  "#f57d10",
  "#e2a007",
  "#10b875",
  "#089da8",
  "#147afa",
  "#7555d6",
  "#e33780",
  "#252931",
];

export function letterColor(link: Link) {
  if (link.iconColor) return link.iconColor;
  const host = parseAddress(link.url)?.hostname || link.url;
  return colors[
    Array.from(host).reduce((n, c) => n + c.charCodeAt(0), 0) % colors.length
  ];
}
