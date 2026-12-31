import { API } from "../../types";
import { asLink, favorites } from "./catalog";

export type IconSource =
  | "auto"
  | "library"
  | "text"
  | "upload"
  | "touch"
  | "favicon"
  | "google"
  | "duck";

export type Link = {
  customIcon?: string;
  iconPositionX?: number;
  iconPositionY?: number;
  iconSource?: IconSource;
  iconBrand?: string;
  iconText?: string;
  iconColor?: string;
  iconFontSize?: number;
  name?: string;
  url: string;
};

// Existing links stay valid as-is, including in older JSON backups.
export type Folder = { name: string; children: Link[] };
export type Shortcut = Link | Folder;

export type Data = {
  links: Shortcut[];
  // Absolute starts of user-created pages. Responsive page breaks are transient.
  pageBreaks?: number[];
  linkOpenStyle: boolean;
  columns?: number;
  rows?: number;
  iconSize?: number;
  iconRadius?: number;
  hideNames?: boolean;
  visible?: boolean;
};

export type Props = API<Data>;

export const defaultData: Data = {
  links: favorites.map(asLink),
  linkOpenStyle: false,
};
