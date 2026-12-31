import React, { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLabels } from "../../../hooks/useLabels";
import { Icon } from "../../../views/shared";
import type { Folder, Link } from "./types";

type Props = {
  tray: React.RefObject<HTMLDivElement>;
  folder: Folder;
  managing: boolean;
  preview: boolean;
  hideNames?: boolean;
  style: React.CSSProperties;
  renderChild: (link: Link, child: number, columns: number) => React.ReactNode;
  onClose: () => void;
  onRename: (name: string) => void;
  onManage: () => void;
  onUngroup: () => void;
};

export default function ShortcutFolder({
  tray,
  folder,
  style,
  managing,
  preview,
  hideNames,
  renderChild,
  onClose,
  onRename,
  onManage,
  onUngroup,
}: Props) {
  const t = useLabels();
  const [name, setName] = useState<string>();
  const heading = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const editing = name !== undefined;
  const columns = Math.min(
    6,
    Math.max(4, folder.children.length),
    Math.max(2, Math.floor((window.innerWidth - 60) / 96)),
  );
  useLayoutEffect(() => {
    if (preview) return;
    const previous = document.activeElement;
    heading.current?.focus({ preventScroll: true });
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    };
  }, [preview]);
  useLayoutEffect(() => {
    if (editing) input.current?.select();
    else if (!preview && document.activeElement === document.body)
      heading.current?.focus({ preventScroll: true });
  }, [editing, preview]);
  // Clicking empty space in a tray can leave focus on the document itself.
  useLayoutEffect(() => {
    if (preview) return;
    function dismiss(e: KeyboardEvent) {
      if (e.target === document.body && e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [preview, onClose]);

  function save() {
    if (name?.trim() && name.trim() !== folder.name) onRename(name.trim());
    setName(undefined);
  }
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={folder.name}
      className={"ShortcutFolder" + (preview ? " is-preview" : "")}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.nativeEvent.isComposing) return;
        if (e.key === "Escape") {
          if (editing) setName(undefined);
          else onClose();
        }
        if (e.key === "Tab") {
          const all = e.currentTarget.querySelectorAll<HTMLElement>(
            "a[href], button, input",
          );
          const first = all[0],
            last = all[all.length - 1];
          if (
            (e.shiftKey && e.target === first) ||
            (!e.shiftKey && e.target === last)
          ) {
            e.preventDefault();
            (e.shiftKey ? last : first).focus();
          }
        }
      }}
    >
      <div
        className="ShortcutFolder-body"
        style={{ ...style, "--folder-columns": columns } as React.CSSProperties}
      >
        <header>
          {editing ? (
            <input
              ref={input}
              aria-label={t("文件夹名称", "Folder name")}
              value={name}
              maxLength={48}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  e.currentTarget.blur();
                }
              }}
              onBlur={save}
            />
          ) : (
            <button
              type="button"
              className="ShortcutFolder-title"
              ref={heading}
              title={t("重命名", "Rename")}
              onClick={() => setName(folder.name)}
            >
              <span>{folder.name}</span> <Icon name="edit-3" />
            </button>
          )}
          <button
            className="ShortcutFolder-close"
            type="button"
            aria-label={t("关闭", "Close")}
            onClick={onClose}
          >
            <Icon name="x" />
          </button>
        </header>
        <div
          className={
            "Links ShortcutFolder-tray" +
            (managing ? " Links--manage" : "") +
            (hideNames ? " Links--noNames" : "")
          }
          ref={tray}
        >
          <div className="ShortcutFolder-grid">
            {folder.children.map((item, i) => renderChild(item, i, columns))}
          </div>
        </div>
        {!preview && (
          <footer>
            {managing && (
              <button type="button" onClick={onUngroup}>
                <Icon name="folder-minus" />
                {t("解散文件夹", "Ungroup")}
              </button>
            )}
            <button type="button" onClick={onManage}>
              <Icon name={managing ? "check" : "edit-2"} />
              {managing ? t("完成", "Done") : t("整理", "Organize")}
            </button>
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}
