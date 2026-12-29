const names: Record<string, [string, string]> = {
  "widget/time": ["时钟", "clock"],
  "widget/search": ["搜索框", "search"],
  "widget/links": ["快捷导航", "grid"],
  "widget/message": ["自定义文字", "type"],
  "widget/notes": ["便签", "edit-3"],
  "widget/greeting": ["问候语", "sunrise"],
  "widget/workHours": ["工作时间", "briefcase"],
  "widget/ipInfo": ["IP 信息", "map-pin"],
  "widget/weather": ["天气", "cloud"],
};

export function widgetName(key: string, name: string) {
  const [zh, icon] = names[key] ?? [name, "box"];
  return { zh, icon };
}
