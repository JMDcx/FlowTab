import React, { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLabels } from "../../hooks/useLabels";
import { Icon } from "./icons";
import Logo from "./Logo";
import "./SideSheet.sass";

type Props = {
  side: "left" | "right";
  title: string;
  className: string;
  onClose: () => void;
  children: React.ReactNode | ((dismiss: () => void) => React.ReactNode);
};

export default function SideSheet({
  side,
  title,
  className,
  onClose,
  children,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  const t = useLabels();

  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    el
      .querySelector<HTMLElement>("[data-initial-focus]")
      ?.focus({ preventScroll: true });
    return () => el.close();
  }, []);

  function dismiss() {
    if (closing) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) onClose();
    else setClosing(true);
  }

  // Also complete dismissal if the animation is interrupted or disabled.
  useLayoutEffect(() => {
    if (!closing) return;
    const id = window.setTimeout(onClose, 260);
    return () => window.clearTimeout(id);
  }, [closing, onClose]);

  return createPortal(
    <dialog
      ref={dialog}
      aria-label={title}
      className={
        "SideSheet SideSheet--" +
        side +
        " " +
        className +
        (closing ? " is-closing" : "")
      }
      onKeyDown={(event) => {
        event.stopPropagation();
        if (
          side === "left" &&
          event.key === "s" &&
          !(event.target as Element).closest(
            "input,select,textarea,[contenteditable]",
          ) &&
          !event.ctrlKey &&
          !event.metaKey
        )
          dismiss();
      }}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
    >
      <div
        className={"plane " + className + "-panel"}
        onAnimationEnd={(e) => {
          if (
            closing &&
            e.target === e.currentTarget &&
            e.animationName === "Sheet-out"
          )
            onClose();
        }}
      >
        <div className="Sheet-heading">
          <Logo />
          <h2>{title}</h2>
          <button
            type="button"
            className="Sheet-close"
            onClick={dismiss}
            aria-label={t("关闭", "Close")}
          >
            <Icon name="x" />
          </button>
        </div>
        {typeof children === "function" ? children(dismiss) : children}
      </div>
    </dialog>,
    document.body,
  );
}
