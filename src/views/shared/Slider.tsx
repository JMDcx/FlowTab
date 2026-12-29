import React from "react";

type Props = {
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
};

export default function Slider(props: Props) {
  const { min, max, value } = props;
  const progress =
    (100 * (Math.min(max, Math.max(min, value)) - min)) / (max - min);
  return (
    <input
      className="Slider"
      type="range"
      {...props}
      style={{ "--progress": progress + "%" } as React.CSSProperties}
    />
  );
}
