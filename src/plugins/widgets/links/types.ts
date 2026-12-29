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

export type Data = {
  links: Link[];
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
