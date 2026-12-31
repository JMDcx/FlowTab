import { flattenLinks } from "./folders";
import type { Link, Shortcut } from "./types";

export const groups = {
  popular: ["常用网站", "Favorites"],
  ai: ["AI 工具", "AI tools"],
  work: ["办公邮箱", "Work"],
  search: ["搜索资讯", "Search"],
  dev: ["开发技术", "Dev"],
  study: ["学习科研", "Research"],
  social: ["社交社区", "Social"],
  media: ["影音娱乐", "Media"],
  design: ["设计素材", "Design"],
  life: ["生活购物", "Life"],
} as const;

export type Group = keyof typeof groups;

function site(
  icon: string,
  name: string,
  address: string,
  group: Exclude<Group, "popular">,
  background = "#fff",
  scale = 66,
  keywords = "",
  aliases: string[] = [],
) {
  const url = "https://" + address;
  const host = new URL(url).hostname.replace(/^www\./, "");
  return { icon, name, url, group, background, scale, keywords, host, aliases };
}

// Keep the starter page in reading order. These are direct URLs, with no tracking links.
export const favorites = [
  site("google", "Google", "www.google.com/", "search", "#fff", 64, "谷歌", [
    "google.com.hk",
    "google.co.uk",
  ]),
  site("x", "X", "x.com/", "social", "#000", 58, "推特 Twitter", [
    "twitter.com",
  ]),
  site(
    "gemini",
    "Gemini",
    "gemini.google.com/",
    "ai",
    "transparent",
    94,
    "谷歌 双子座",
  ),
  site("openai", "ChatGPT", "chatgpt.com/", "ai", "#fff", 72, "OpenAI", [
    "chat.openai.com",
    "openai.com",
  ]),
  site("github", "GitHub", "github.com/", "dev", "#24292f", 72, "代码 仓库"),
  site(
    "outlook",
    "Outlook",
    "outlook.live.com/",
    "work",
    "#0878ce",
    69,
    "微软邮箱 hotmail",
    [
      "outlook.office.com",
      "outlook.office365.com",
      "outlook.com",
      "hotmail.com",
    ],
  ),
  site(
    "drive",
    "Google Drive",
    "drive.google.com/",
    "work",
    "transparent",
    91,
    "谷歌云端硬盘 网盘",
  ),
  site("qq", "QQ邮箱", "mail.qq.com/", "work", "#15c775", 62, "腾讯 mail"),
  site("gmail", "Gmail", "mail.google.com/", "work", "#fff", 67, "谷歌邮箱", [
    "gmail.com",
  ]),
  site("notion", "Notion", "www.notion.so/", "work", "#fff", 66, "笔记", [
    "notion.com",
  ]),
  site(
    "translate",
    "Google 翻译",
    "translate.google.com/",
    "search",
    "#4285f4",
    65,
    "谷歌 翻译 translate",
  ),
  site("zhihu", "知乎", "www.zhihu.com/", "social", "#087ff5", 63, "zhihu"),
  site(
    "bilibili",
    "哔哩哔哩",
    "www.bilibili.com/",
    "media",
    "#fb7299",
    64,
    "B站 b站",
  ),
  site(
    "youtube",
    "YouTube",
    "www.youtube.com/",
    "media",
    "#fff",
    70,
    "油管 视频",
    ["youtu.be"],
  ),
  site(
    "scholar",
    "Google Scholar",
    "scholar.google.com/",
    "study",
    "#27292e",
    74,
    "谷歌学术 论文",
    ["scholar.google.com.hk"],
  ),
  site(
    "deepseek",
    "DeepSeek",
    "chat.deepseek.com/",
    "ai",
    "#fff",
    75,
    "深度求索",
    ["deepseek.com"],
  ),
  site(
    "onedrive",
    "OneDrive",
    "onedrive.live.com/",
    "work",
    "#fff",
    75,
    "微软网盘",
    ["onedrive.com"],
  ),
  site("bing", "Bing", "www.bing.com/", "search", "#fff", 67, "必应 微软"),
];

export const sites = [
  ...favorites,
  site(
    "siliconcloud",
    "硅基流动",
    "cloud.siliconflow.cn/",
    "ai",
    "#fff",
    68,
    "SiliconFlow",
    ["siliconflow.cn"],
  ),
  site("claude", "Claude", "claude.ai/", "ai", "#fff6ee", 72, "Anthropic"),
  site("kimi", "Kimi", "www.kimi.com/", "ai", "#fff", 70, "月之暗面", [
    "kimi.moonshot.cn",
  ]),
  site("qwen", "千问", "www.qianwen.com/", "ai", "#fff", 73, "通义 阿里 Qwen", [
    "qianwen.aliyun.com",
    "tongyi.aliyun.com",
    "chat.qwen.ai",
  ]),
  site("grok", "Grok", "grok.com/", "ai"),
  site("perplexity", "Perplexity", "www.perplexity.ai/", "ai"),
  site(
    "copilot",
    "Copilot",
    "copilot.microsoft.com/",
    "ai",
    "#fff",
    68,
    "微软",
  ),
  site("doubao", "豆包", "www.doubao.com/", "ai"),
  site(
    "huggingface",
    "Hugging Face",
    "huggingface.co/",
    "ai",
    "#fff",
    75,
    "模型",
  ),
  site("aistudio", "AI Studio", "aistudio.google.com/", "ai"),
  site("notebooklm", "NotebookLM", "notebooklm.google.com/", "ai"),
  site("cursor", "Cursor", "cursor.com/", "ai"),
  site("ollama", "Ollama", "ollama.com/", "ai"),
  site("midjourney", "Midjourney", "www.midjourney.com/", "ai"),
  site("yuanbao", "腾讯元宝", "yuanbao.tencent.com/", "ai"),
  site("coze", "扣子", "www.coze.cn/", "ai", "#fff", 64, "coze", ["coze.com"]),
  site(
    "githubcopilot",
    "GitHub Copilot",
    "github.com/copilot",
    "ai",
    "#21262d",
  ),
  site(
    "mail163",
    "网易邮箱",
    "mail.163.com/",
    "work",
    "#d52328",
    74,
    "163 邮件",
  ),
  site(
    "baiducloud",
    "百度网盘",
    "pan.baidu.com/",
    "work",
    "#fff",
    74,
    "百度云",
  ),
  site(
    "calendar",
    "Google 日历",
    "calendar.google.com/",
    "work",
    "#fff",
    68,
    "calendar",
  ),
  site(
    "docs",
    "Google 文档",
    "docs.google.com/",
    "work",
    "#3679ea",
    62,
    "docs",
  ),
  site(
    "sheets",
    "Google 表格",
    "sheets.google.com/",
    "work",
    "#129568",
    62,
    "sheets",
  ),
  site(
    "onedoc",
    "Microsoft 365",
    "www.office.com/",
    "work",
    "#e44a1b",
    63,
    "office",
    ["microsoft365.com"],
  ),
  site(
    "microsoft",
    "Microsoft",
    "www.microsoft.com/",
    "work",
    "#fff",
    57,
    "微软",
  ),
  site("keep", "Google Keep", "keep.google.com/", "work", "#fff", 68, "笔记"),
  site("meet", "Google Meet", "meet.google.com/", "work", "#fff", 65, "会议"),
  site("teams", "Teams", "teams.microsoft.com/", "work"),
  site("zoom", "Zoom", "zoom.us/", "work", "#fff", 69, "会议", ["zoom.com"]),
  site("dropbox", "Dropbox", "www.dropbox.com/", "work"),
  site("slack", "Slack", "slack.com/", "work"),
  site("trello", "Trello", "trello.com/", "work", "#076cd2", 59),
  site(
    "protonmail",
    "Proton Mail",
    "mail.proton.me/",
    "work",
    "#6752dd",
    64,
    "邮箱",
  ),
  site("icloud", "iCloud", "www.icloud.com/", "work", "#258afa", 67, "苹果"),
  site(
    "newsnow",
    "NewsNow",
    "newsnow.busiyi.world/",
    "search",
    "#ef4139",
    85,
    "热点 新闻",
  ),
  site("baidu", "百度", "www.baidu.com/", "search", "#2c4ef8", 65),
  site("deepl", "DeepL", "www.deepl.com/", "search", "#092544", 64, "翻译"),
  site(
    "wikipedia",
    "维基百科",
    "www.wikipedia.org/",
    "search",
    "#30323a",
    70,
    "百科",
  ),
  site("duckduckgo", "DuckDuckGo", "duckduckgo.com/", "search", "#fff", 94),
  site("news", "Google 新闻", "news.google.com/", "search", "#467ce9"),
  site("bbc", "BBC", "www.bbc.com/", "search", "#b40000", 71),
  site("yahoo", "Yahoo", "www.yahoo.com/", "search", "#6000cf"),
  site(
    "hackernews",
    "Hacker News",
    "news.ycombinator.com/",
    "search",
    "#ff6600",
    82,
  ),
  site("csdn", "CSDN", "www.csdn.net/", "dev", "#e94030", 64, "博客"),
  site("alibabacloud", "阿里云", "www.aliyun.com/", "dev", "#fff", 73),
  site("tencentcloud", "腾讯云", "cloud.tencent.com/", "dev", "#fff", 73),
  site(
    "chrome",
    "Chrome 商店",
    "chromewebstore.google.com/",
    "dev",
    "#fff",
    72,
    "扩展 插件",
  ),
  site("stackoverflow", "Stack Overflow", "stackoverflow.com/", "dev"),
  site("mdn", "MDN", "developer.mozilla.org/", "dev", "#fff", 76),
  site("gitlab", "GitLab", "gitlab.com/", "dev"),
  site("docker", "Docker Hub", "hub.docker.com/", "dev", "#fff", 71, "容器", [
    "docker.com",
  ]),
  site("vercel", "Vercel", "vercel.com/", "dev", "#fff", 63),
  site("npm", "npm", "www.npmjs.com/", "dev"),
  site(
    "cloudflare",
    "Cloudflare",
    "dash.cloudflare.com/",
    "dev",
    "#fff",
    77,
    "",
    ["cloudflare.com"],
  ),
  site("python", "Python", "www.python.org/", "dev"),
  site(
    "leetcode",
    "LeetCode",
    "leetcode.cn/",
    "dev",
    "#ee9700",
    59,
    "力扣 算法",
    ["leetcode.com"],
  ),
  site("gitee", "Gitee", "gitee.com/", "dev", "#c71d23"),
  site("juejin", "稀土掘金", "juejin.cn/", "dev", "#1e80ff"),
  site("dev", "DEV", "dev.to/", "dev", "#111"),
  site("v2ex", "V2EX", "www.v2ex.com/", "dev", "#37393a"),
  site("codepen", "CodePen", "codepen.io/", "dev", "#12131b"),
  site("pypi", "PyPI", "pypi.org/", "dev", "#2775ac"),
  site("arxiv", "arXiv", "arxiv.org/", "study", "#b32428", 60, "论文 预印本"),
  site(
    "semanticscholar",
    "Semantic Scholar",
    "www.semanticscholar.org/",
    "study",
    "#1d385c",
    67,
    "论文",
  ),
  site(
    "overleaf",
    "Overleaf",
    "www.overleaf.com/",
    "study",
    "#419e43",
    69,
    "LaTeX 论文",
  ),
  site("kaggle", "Kaggle", "www.kaggle.com/", "study", "#16ade5", 57),
  site(
    "colab",
    "Google Colab",
    "colab.research.google.com/",
    "study",
    "#ee9300",
  ),
  site("coursera", "Coursera", "www.coursera.org/", "study", "#0056d2"),
  site(
    "zotero",
    "Zotero",
    "www.zotero.org/",
    "study",
    "#ca2128",
    59,
    "论文 文献",
  ),
  site("pubmed", "PubMed", "pubmed.ncbi.nlm.nih.gov/", "study", "#295d91"),
  site(
    "researchgate",
    "ResearchGate",
    "www.researchgate.net/",
    "study",
    "#00ad99",
  ),
  site("instagram", "Instagram", "www.instagram.com/", "social"),
  site(
    "telegram",
    "Telegram",
    "web.telegram.org/",
    "social",
    "#fff",
    100,
    "电报",
    ["t.me", "telegram.org"],
  ),
  site(
    "linkedin",
    "LinkedIn",
    "www.linkedin.com/",
    "social",
    "#fff",
    69,
    "领英",
  ),
  site("whatsapp", "WhatsApp", "web.whatsapp.com/", "social", "#fff", 74, "", [
    "whatsapp.com",
  ]),
  site("discord", "Discord", "discord.com/", "social"),
  site("reddit", "Reddit", "www.reddit.com/", "social"),
  site("facebook", "Facebook", "www.facebook.com/", "social", "#fff", 100),
  site("medium", "Medium", "medium.com/", "social"),
  site("weibo", "微博", "weibo.com/", "social", "#e53436"),
  site("wechat", "微信", "wx.qq.com/", "social", "#07c160", 67, "wechat", [
    "weixin.qq.com",
  ]),
  site(
    "rednote",
    "小红书",
    "www.xiaohongshu.com/",
    "social",
    "#ff2442",
    75,
    "rednote",
  ),
  site("douban", "豆瓣", "www.douban.com/", "social", "#13884d"),
  site("quora", "Quora", "www.quora.com/", "social", "#b72620"),
  site("wordpress", "WordPress", "wordpress.com/", "social", "#227298"),
  site("kuaishou", "快手", "www.kuaishou.com/", "media", "#ff5315", 61),
  site(
    "spotify",
    "Spotify",
    "open.spotify.com/",
    "media",
    "#fff",
    100,
    "音乐",
    ["spotify.com"],
  ),
  site("netflix", "Netflix", "www.netflix.com/", "media", "#111", 62, "网飞"),
  site("tiktok", "TikTok", "www.tiktok.com/", "media", "#fff", 65),
  site("tiktok", "抖音", "www.douyin.com/", "media", "#fff", 65),
  site("netease", "网易云音乐", "music.163.com/", "media", "#db1728", 70),
  site("twitch", "Twitch", "www.twitch.tv/", "media", "#8d40f7"),
  site(
    "youtubeMusic",
    "YouTube Music",
    "music.youtube.com/",
    "media",
    "#e31e27",
  ),
  site("imdb", "IMDb", "www.imdb.com/", "media", "#191919", 69),
  site("soundcloud", "SoundCloud", "soundcloud.com/", "media", "#f50"),
  site("vimeo", "Vimeo", "vimeo.com/", "media", "#16abe3"),
  site(
    "steam",
    "Steam",
    "store.steampowered.com/",
    "media",
    "#193049",
    72,
    "游戏",
    ["steamcommunity.com"],
  ),
  site(
    "civitai",
    "Civitai",
    "civitai.com/",
    "design",
    "transparent",
    94,
    "模型",
  ),
  site(
    "photos",
    "Google 相册",
    "photos.google.com/",
    "design",
    "#fff",
    69,
    "photos",
  ),
  site("figma", "Figma", "www.figma.com/", "design", "#fff", 72),
  site("pinterest", "Pinterest", "www.pinterest.com/", "design", "#fff", 95),
  site("unsplash", "Unsplash", "unsplash.com/", "design", "#111"),
  site("dribbble", "Dribbble", "dribbble.com/", "design", "#de497e"),
  site("canva", "Canva", "www.canva.com/", "design", "#00aeb9"),
  site("behance", "Behance", "www.behance.net/", "design", "#1769ff"),
  site(
    "maps",
    "Google 地图",
    "maps.google.com/",
    "life",
    "#fff",
    70,
    "地图 导航 maps",
  ),
  site("jd", "京东商城", "www.jd.com/", "life", "#e51424", 65, "购物"),
  site("meituan", "美团", "www.meituan.com/", "life", "#ec9f00", 61),
  site("xiaomi", "小米", "www.mi.com/", "life", "#f65b05", 65, "xiaomi"),
  site("taobao", "淘宝", "www.taobao.com/", "life", "#f50"),
  site("amazon", "Amazon", "www.amazon.com/", "life", "#1e2936", 68, "亚马逊", [
    "amazon.cn",
    "amazon.co.jp",
  ]),
  site("airbnb", "Airbnb", "www.airbnb.com/", "life"),
  site("paypal", "PayPal", "www.paypal.com/", "life"),
  site("ebay", "eBay", "www.ebay.com/", "life", "#2968bd"),
  site("alipay", "支付宝", "www.alipay.com/", "life", "#1681fc"),
  site("apple", "Apple", "www.apple.com/", "life", "#101010", 61, "苹果"),
];

export type Site = (typeof sites)[number];
export const asLink = ({ name, url }: Site): Link => ({ name, url });

export function searchSites(term: string) {
  const value = term.trim().toLowerCase();
  return sites.filter((site) =>
    [site.name, site.host, site.keywords, ...site.aliases].some((part) =>
      part.toLowerCase().includes(value),
    ),
  );
}

const byDomain = new Map<string, Site>();
for (const item of sites) {
  for (const domain of [item.host, ...item.aliases]) {
    if (!byDomain.has(domain)) byDomain.set(domain, item);
  }
}

export function parseAddress(value: string): URL | undefined {
  const input = value.trim();
  if (!input || input.startsWith("/") || input.includes("\\")) return;
  try {
    const scheme = /^[a-z][a-z0-9+.-]*:/i.test(input);
    const hostWithPort = /^(localhost|[\w.-]+\.[\w-]+):\d+([/?#]|$)/i.test(
      input,
    );
    if (scheme && !hostWithPort && !/^https?:\/\//i.test(input)) return;
    const url = new URL(scheme && !hostWithPort ? input : "https://" + input);
    if (/^https?:$/.test(url.protocol) && !url.username && !url.password)
      return url;
  } catch {
    return;
  }
}

export function matchSite(url?: URL) {
  if (!url) return;
  const host = url.hostname.replace(/^www\./, "");
  if (host === "github.com" && /^\/copilot(\/|$)/.test(url.pathname))
    return sites.find((s) => s.icon === "githubcopilot");
  if (host === "google.com" && /^\/maps(\/|$)/.test(url.pathname))
    return byDomain.get("maps.google.com");
  for (
    let name = host;
    name.includes(".");
    name = name.slice(name.indexOf(".") + 1)
  ) {
    const found = byDomain.get(name);
    if (found) return found;
  }
}

export function displayName(link: Link) {
  const url = parseAddress(link.url);
  return link.name?.trim() || matchSite(url)?.name || url?.hostname || link.url;
}

// Bookmark paths are distinct. Ignore www, scheme and a final slash for identical destinations.
export function destination(value: string) {
  const url = parseAddress(value);
  return url
    ? url.host.replace(/^www\./, "") +
        url.pathname.replace(/\/$/, "") +
        url.search +
        url.hash
    : value;
}

export function missingSites(links: Shortcut[], choices: Site[]) {
  const existing = new Set(
    flattenLinks(links).map((link) => destination(link.url)),
  );
  return choices.filter((site) => !existing.has(destination(site.url)));
}
