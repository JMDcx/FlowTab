import { useIntl } from "react-intl";

export function useLabels() {
  const chinese = useIntl().locale.startsWith("zh");
  return (zh: string, en: string) => (chinese ? zh : en);
}
