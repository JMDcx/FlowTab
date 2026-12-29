import React from "react";
import { Icon } from "../../../views/shared";
import { displayName, parseAddress } from "./catalog";
import SiteIcon from "./SiteIcon";
import type { Link } from "./types";
import { useLabels } from "../../../hooks/useLabels";

type Props = {
  link: Link;
  radius: number;
  managing: boolean;
  openInNewTab: boolean;
  onManage: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

const LinkTile: React.FC<Props> = ({
  link,
  radius,
  managing,
  openInNewTab,
  onManage,
  onEdit,
  onDelete,
}) => {
  const t = useLabels();
  const name = displayName(link);
  const content = (
    <>
      <span className="LinkTile-circle">
        <SiteIcon link={link} radius={radius} />
        {managing && (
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

  if (managing)
    return (
      <>
        <button
          className="LinkTile"
          draggable
          type="button"
          aria-label={t("编辑 ", "Edit ") + name}
          title={name}
          onClick={onEdit}
          onContextMenu={(e) => e.preventDefault()}
        >
          {content}
        </button>
        <button
          className="LinkTile-delete"
          type="button"
          aria-label={t("删除 ", "Remove ") + name}
          onClick={onDelete}
        >
          <Icon name="x" />
        </button>
      </>
    );

  return (
    <a
      className="LinkTile"
      href={parseAddress(link.url)?.href}
      draggable
      target={openInNewTab ? "_blank" : "_self"}
      rel="noopener noreferrer"
      title={name}
      aria-label={name}
      onContextMenu={(event) => {
        event.preventDefault();
        onManage();
      }}
      onKeyDown={(event) => {
        if (event.key === "F2") {
          event.preventDefault();
          onManage();
        }
      }}
    >
      {content}
    </a>
  );
};

export default LinkTile;
