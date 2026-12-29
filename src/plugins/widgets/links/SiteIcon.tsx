import React from "react";
import type { Link } from "./types";
import { iconOptions, initials, letterColor } from "./icons";

type Props = { link: Link; radius?: number };

const SiteIcon: React.FC<Props> = ({ link, radius = 50 }) => {
  const options = React.useMemo(() => iconOptions(link), [link]);
  const [failed, setFailed] = React.useState<string[]>([]);
  const image = options.find((item) => !failed.includes(item.src));
  const skip = () => image && setFailed((items) => [...items, image.src]);
  return (
    <span
      className="SiteIcon"
      style={{
        backgroundColor: image ? image.background : letterColor(link),
        borderRadius: radius + "%",
      }}
    >
      {image ? (
        <img
          key={image.src}
          alt=""
          draggable={false}
          src={image.src}
          referrerPolicy="no-referrer"
          onLoad={(e) => {
            // Ignore tiny placeholders returned by some providers.
            if (
              e.currentTarget.naturalWidth < 12 ||
              e.currentTarget.naturalHeight < 12
            )
              skip();
          }}
          onError={skip}
          style={{
            width: image.scale + "%",
            height: image.scale + "%",
            objectFit: image.cover ? "cover" : "contain",
            objectPosition: image.cover
              ? (link.iconPositionX ?? 50) +
                "% " +
                (link.iconPositionY ?? 50) +
                "%"
              : undefined,
          }}
        />
      ) : (
        <span style={{ fontSize: (link.iconFontSize ?? 38) + "%" }}>
          {initials(link)}
        </span>
      )}
    </span>
  );
};

export default SiteIcon;
