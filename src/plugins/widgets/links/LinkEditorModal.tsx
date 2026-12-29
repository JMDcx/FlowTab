import Slider from "../../../views/shared/Slider";
import React, { useRef, useState } from "react";
import { Icon } from "../../../views/shared";
import { matchSite, parseAddress, searchSites } from "./catalog";
import {
  colors,
  initials,
  letterColor,
  remoteIcons,
  RemoteSource,
  sourceFor,
} from "./icons";
import SiteIcon from "./SiteIcon";
import type { IconSource, Link } from "./types";
import { useLabels } from "../../../hooks/useLabels";

type Props = {
  initialValue?: Link;
  initialUrl: string;
  radius: number;
  onClose: () => void;
  onDelete?: () => void;
  onSave: (link: Link) => void;
};

// Keep the original aspect ratio for the crop controls without storing a full-size photo.
async function readIcon(file: File) {
  const image = new Image();
  const url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode();
    const scale = Math.min(
      1,
      512 / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is not available");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.92);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const LinkEditor: React.FC<Props> = ({
  initialValue,
  initialUrl,
  radius,
  onClose,
  onDelete,
  onSave,
}) => {
  const t = useLabels();
  const upload = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<Link>(initialValue ?? { url: initialUrl });
  const [confirmedUrl, setConfirmedUrl] = useState(initialValue?.url ?? "");
  const [selecting, setSelecting] = useState(!!initialValue);
  const [showMore, setShowMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const scroll = useRef<HTMLDivElement>(null);
  const source = sourceFor(draft);
  React.useEffect(() => {
    if (!selecting || !(showMore || source === "text" || source === "upload"))
      return;
    const el = scroll.current;
    if (!el) return;
    const target = el.querySelector<HTMLElement>(
      ".LinkEditor-options, .LinkEditor-library",
    );
    if (!target) return;
    const bottom =
      target.getBoundingClientRect().bottom - el.getBoundingClientRect().bottom;
    if (bottom > 0)
      el.scrollBy({
        top: bottom + 16,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }, [showMore, source, selecting]);
  const parsed = parseAddress(draft.url);
  const brand = matchSite(parsed);
  const name =
    draft.name ?? brand?.name ?? parsed?.hostname.replace(/^www\./, "") ?? "";
  // Do not query a partially typed hostname or send individual keystrokes to icon providers.
  const preview = { ...draft, name, url: brand ? draft.url : confirmedUrl };
  const remote =
    parsed && draft.url === confirmedUrl ? remoteIcons(parsed) : {};
  const sourceLabels: Record<RemoteSource, string> = {
    touch: t("高清图标", "Touch icon"),
    favicon: t("站点原图", "Favicon"),
    google: "Google",
    duck: "DuckDuckGo",
  };
  const update = (change: Partial<Link>) => {
    setDraft((old) => ({ ...old, ...change }));
    setError("");
  };
  const choose = (iconSource: IconSource) => {
    setShowMore(false);
    update({ iconSource });
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (
      !parsed ||
      (!draft.url.includes("://") &&
        !parsed.hostname.includes(".") &&
        parsed.hostname !== "localhost" &&
        !parsed.hostname.startsWith("["))
    ) {
      setError(
        t(
          "请输入有效的网址，例如 github.com",
          "Enter a valid address, such as github.com",
        ),
      );
      return;
    }
    if (!selecting) {
      setConfirmedUrl(draft.url);
      setSelecting(true);
      setError("");
      return;
    }
    const saved: Link = {
      ...draft,
      url: parsed.href,
      name: name.trim() || undefined,
    };
    if (source !== "library") delete saved.iconBrand;
    if (source !== "upload") {
      delete saved.customIcon;
      delete saved.iconPositionX;
      delete saved.iconPositionY;
    }
    if (source !== "text") {
      delete saved.iconColor;
      delete saved.iconFontSize;
      delete saved.iconText;
    }
    onSave(saved);
  }

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const customIcon = await readIcon(file);
      setShowMore(false);
      update({
        customIcon,
        iconSource: "upload",
        iconPositionX: 50,
        iconPositionY: 50,
      });
    } catch {
      setError(
        t(
          "无法打开图片，请尝试 PNG 或 JPG。",
          "Could not load that image. Try a PNG or JPEG.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }

  function choice(key: IconSource, label: string, content: React.ReactNode) {
    return (
      <button
        key={key}
        type="button"
        aria-pressed={key === source}
        onClick={() =>
          key === "upload" && !draft.customIcon
            ? upload.current?.click()
            : choose(key)
        }
      >
        {content}
        <small>{label}</small>
      </button>
    );
  }

  return (
    <form className="LinkEditor" onSubmit={submit}>
      <div className="LinkDrawer-scroll Sheet-scroll" ref={scroll}>
        <div className="LinkEditor-body Sheet-row" key={String(selecting)}>
          <div className="LinkEditor-preview">
            {parsed ? (
              <SiteIcon link={preview} radius={radius} />
            ) : (
              <Icon name="globe" />
            )}
            <div>
              <strong>{name || t("自定义网站", "Custom website")}</strong>
              <small>
                {parsed?.hostname ||
                  t(
                    "填写网址后可选择图标",
                    "Enter an address to choose an icon",
                  )}
              </small>
            </div>
          </div>
          {!selecting || initialValue ? (
            <>
              <label>
                {t("网站地址", "Website URL")}
                <input
                  autoFocus
                  data-initial-focus
                  value={draft.url}
                  inputMode="url"
                  onBlur={() => setConfirmedUrl(draft.url)}
                  placeholder="https://github.com"
                  onChange={(e) => {
                    const url = e.target.value;
                    setShowMore(false);
                    update({
                      url,
                      iconSource:
                        source === "text" ||
                        source === "upload" ||
                        source === "library"
                          ? source
                          : "auto",
                    });
                  }}
                />
              </label>
              <label>
                {t("网站名称", "Website name")}
                <input
                  value={name}
                  placeholder={t("根据网址自动填写", "Filled from the address")}
                  onChange={(e) => update({ name: e.target.value })}
                />
              </label>
            </>
          ) : (
            <button
              type="button"
              className="LinkEditor-back"
              onClick={() => setSelecting(false)}
            >
              <Icon name="chevron-left" />
              {t("修改网址与名称", "Edit address and name")}
            </button>
          )}
          {selecting && (
            <>
              <h3>{t("选择图标", "Choose icon")}</h3>
              <div className="LinkEditor-choices">
                {choice(
                  "auto",
                  brand ? t("品牌图标", "Brand") : t("自动获取", "Automatic"),
                  <SiteIcon
                    link={{ ...preview, iconSource: "auto" }}
                    radius={radius}
                  />,
                )}
                {choice(
                  "text",
                  t("纯色图标", "Letters"),
                  <SiteIcon
                    link={{ ...preview, iconSource: "text" }}
                    radius={radius}
                  />,
                )}
                {choice(
                  "upload",
                  t("本地图标", "Upload"),
                  draft.customIcon ? (
                    <SiteIcon
                      link={{ ...preview, iconSource: "upload" }}
                      radius={radius}
                    />
                  ) : (
                    <span className="LinkEditor-upload">
                      <Icon name="upload" />
                    </span>
                  ),
                )}
                <button
                  type="button"
                  aria-expanded={showMore}
                  aria-pressed={source in remote || source === "library"}
                  onClick={() => setShowMore(!showMore)}
                >
                  {source in remote || source === "library" ? (
                    <SiteIcon link={preview} radius={radius} />
                  ) : (
                    <span className="LinkEditor-more">
                      <Icon name="image" />
                    </span>
                  )}
                  <small>{t("更多图标", "More")}</small>
                </button>
              </div>
              {showMore && (
                <>
                  {!!parsed && !!Object.keys(remote).length && (
                    <RemoteChoices
                      key={parsed.hostname}
                      urls={remote}
                      labels={sourceLabels}
                      selected={source}
                      onSelect={choose}
                    />
                  )}
                  <IconLibrary
                    onPick={(iconBrand) => {
                      update({ iconSource: "library", iconBrand });
                      setShowMore(false);
                    }}
                  />
                </>
              )}
              {!showMore && source === "text" && (
                <div className="LinkEditor-options">
                  <label>
                    {t("图标文字", "Icon text")}
                    <input
                      value={draft.iconText ?? initials(preview)}
                      onChange={(e) =>
                        update({
                          iconText: Array.from(e.target.value)
                            .slice(0, 2)
                            .join(""),
                        })
                      }
                    />
                  </label>
                  <label>
                    {t("字体大小", "Type size")}{" "}
                    <output>{draft.iconFontSize ?? 38}%</output>
                    <Slider
                      min={20}
                      max={56}
                      value={draft.iconFontSize ?? 38}
                      onChange={(e) =>
                        update({ iconFontSize: Number(e.target.value) })
                      }
                    />
                  </label>
                  <div className="LinkEditor-colors">
                    {colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        style={{ backgroundColor: color }}
                        aria-label={color}
                        onClick={() => update({ iconColor: color })}
                      >
                        {letterColor(draft) === color && <Icon name="check" />}
                      </button>
                    ))}
                    <input
                      aria-label={t("自定义颜色", "Custom color")}
                      type="color"
                      value={letterColor(draft)}
                      onChange={(e) => update({ iconColor: e.target.value })}
                    />
                  </div>
                </div>
              )}
              {!showMore && source === "upload" && draft.customIcon && (
                <div className="LinkEditor-options">
                  {(["iconPositionX", "iconPositionY"] as const).map(
                    (key, i) => (
                      <label key={key}>
                        {i === 0
                          ? t("水平裁切", "Horizontal crop")
                          : t("垂直裁切", "Vertical crop")}
                        <Slider
                          min={0}
                          max={100}
                          value={draft[key] ?? 50}
                          onChange={(e) =>
                            update({ [key]: Number(e.target.value) })
                          }
                        />
                      </label>
                    ),
                  )}
                  <button type="button" onClick={() => upload.current?.click()}>
                    {t("更换图片", "Change image")}
                  </button>
                </div>
              )}
              <input
                hidden
                onChange={onUpload}
                type="file"
                ref={upload}
                accept="image/*"
              />
            </>
          )}
        </div>
      </div>
      <div className="LinkEditor-actions">
        {error && <p role="alert">{error}</p>}
        <button className="primary" type="submit" disabled={busy}>
          {!selecting
            ? t("下一步", "Next")
            : initialValue
              ? t("确定", "Save")
              : t("添加", "Add")}
        </button>
        <button type="button" onClick={onClose}>
          {t("取消", "Cancel")}
        </button>
        {onDelete && (
          <button className="danger" type="button" onClick={onDelete}>
            {t("删除网站", "Remove site")}
          </button>
        )}
      </div>
    </form>
  );
};

const IconLibrary: React.FC<{ onPick: (icon: string) => void }> = ({
  onPick,
}) => {
  const [query, setQuery] = useState("");
  const t = useLabels();
  const matches = searchSites(query);
  return (
    <div className="LinkEditor-library">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (matches.length === 1) onPick(matches[0].icon);
          }
        }}
        aria-label={t("搜索本地图标库", "Search built-in icons")}
        placeholder={t("搜索本地图标库", "Search built-in icons")}
      />
      {matches.length === 0 ? (
        <small>{t("没有匹配的图标", "No matching icons")}</small>
      ) : (
        <div key={query}>
          {matches.map((site) => (
            <button
              type="button"
              key={site.url}
              title={site.name}
              aria-label={site.name}
              onClick={() => onPick(site.icon)}
            >
              <SiteIcon link={site} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

type RemoteProps = {
  urls: Partial<Record<RemoteSource, string>>;
  labels: Record<RemoteSource, string>;
  selected: IconSource;
  onSelect: (key: RemoteSource) => void;
};

const RemoteChoices: React.FC<RemoteProps> = ({
  urls,
  labels,
  selected,
  onSelect,
}) => {
  const [states, setStates] = useState<Partial<Record<RemoteSource, boolean>>>(
    {},
  );
  const t = useLabels();
  return (
    <div className="LinkEditor-choices LinkEditor-remote">
      {(Object.keys(urls) as RemoteSource[]).map((key) => {
        const available = states[key];
        const mark = (ok: boolean) =>
          setStates((last) => ({ ...last, [key]: ok }));
        return (
          <button
            key={key}
            type="button"
            disabled={!available}
            aria-pressed={selected === key}
            onClick={() => onSelect(key)}
          >
            {available === false ? (
              <Icon name="image" />
            ) : (
              <img
                alt=""
                referrerPolicy="no-referrer"
                src={urls[key]}
                onError={() => mark(false)}
                onLoad={(e) =>
                  mark(
                    e.currentTarget.naturalWidth >= 12 &&
                      e.currentTarget.naturalHeight >= 12,
                  )
                }
              />
            )}
            <small>
              {available === false ? t("不可用", "Unavailable") : labels[key]}
            </small>
          </button>
        );
      })}
    </div>
  );
};

export default LinkEditor;
