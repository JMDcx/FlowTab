import React, { useId, useState } from "react";
import { Icon } from "./icons";

type Props = {
  children: React.ReactNode;
  name: string;
  icon?: string;
  value?: string;
};

const ToggleSection: React.FC<Props> = ({ name, icon, value, children }) => {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const id = useId();
  return (
    <div className="Disclosure">
      <button
        className="Disclosure-toggle"
        type="button"
        aria-controls={id}
        aria-expanded={open}
        onClick={() => {
          setMounted(true);
          setOpen(!open);
        }}
      >
        {icon && <Icon name={icon} />}
        <span>{name}</span>
        {value && <small>{value}</small>}
        <Icon name="chevron-down" />
      </button>
      <div
        className="Disclosure-fold"
        id={id}
        aria-hidden={!open}
        ref={(el) => {
          if (el) el.inert = !open;
        }}
        onTransitionEnd={(event) => {
          if (!open && event.target === event.currentTarget) setMounted(false);
        }}
      >
        <div>
          {mounted && <div className="Disclosure-body">{children}</div>}
        </div>
      </div>
    </div>
  );
};

export default ToggleSection;
