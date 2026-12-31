import React from "react";
import { Icon } from "../../../views/shared";
import { displayName, parseAddress } from "./catalog";
import SiteIcon from "./SiteIcon";
import type { Shortcut } from "./types";
import { isFolder } from "./folders";
import { useLabels } from "../../../hooks/useLabels";

export const shortcutName = (item: Shortcut) =>
  isFolder(item) ? item.name : displayName(item);

export function ShortcutIcon({
  item,
  radius,
}: {
  item: Shortcut;
  radius: number;
}) {
  if (!isFolder(item)) return <SiteIcon link={item} radius={radius} />;
  return (
    <span
      className={"FolderIcon" + (item.children.length > 4 ? " is-dense" : "")}
      style={{ borderRadius: radius + "%" }}
      aria-hidden="true"
    >
      {item.children.slice(0, 9).map((child, i) => (
        <SiteIcon key={i + ":" + child.url} link={child} radius={radius} />
      ))}
    </span>
  );
}

type Props = {
  link: Shortcut;
  radius: number;
  managing: boolean;
  openInNewTab: boolean;
  onManage: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onPress: React.PointerEventHandler<HTMLElement>;
};

const LinkTile: React.FC<Props> = ({
  link,
  radius,
  managing,
  openInNewTab,
  onManage,
  onEdit,
  onDelete,
  onPress,
}) => {
  const t = useLabels();
  const name = shortcutName(link);
  const folder = isFolder(link);
  const content = (
    <>
      <span className="LinkTile-circle">
        <ShortcutIcon item={link} radius={radius} />
        {managing && !folder && (
          <span
            className="LinkTile-pencil"
            style={{ borderRadius: radius + "%" }}
          >
            <Icon name="edit-3" />
          </span>
        )}
      </span>
      <span className="LinkTile-label">{name}</span>
    </>
  );
  const shared = {
    className: "LinkTile" + (folder ? " LinkTile--folder" : ""),
    draggable: false,
    title: name,
    onPointerDown: onPress,
    onContextMenu: (event: React.MouseEvent) => {
      event.preventDefault();
      onManage();
    },
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === "F2") {
        event.preventDefault();
        onManage();
      }
    },
  };
  if (!folder && !managing)
    return (
      <a
        {...shared}
        href={parseAddress(link.url)?.href}
        target={openInNewTab ? "_blank" : "_self"}
        rel="noopener noreferrer"
        aria-label={name}
      >
        {content}
      </a>
    );

  return (
    <>
      <button
        {...shared}
        type="button"
        aria-label={
          folder
            ? name +
              t("，文件夹，", ", folder, ") +
              link.children.length +
              t(" 个网站", " sites")
            : t("编辑 ", "Edit ") + name
        }
        aria-haspopup={folder ? "dialog" : undefined}
        onClick={onEdit}
      >
        {content}
      </button>
      {managing && (
        <button
          className="LinkTile-delete"
          type="button"
          aria-label={
            (folder ? t("解散 ", "Ungroup ") : t("删除 ", "Remove ")) + name
          }
          title={
            folder
              ? t("解散文件夹，保留网站", "Ungroup and keep sites")
              : t("删除", "Remove")
          }
          onClick={onDelete}
        >
          <Icon name={folder ? "external-link" : "x"} />
        </button>
      )}
    </>
  );
};

export default LinkTile;
