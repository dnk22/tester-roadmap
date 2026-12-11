import { useEffect, useState } from "react";
import { currentLocale } from "./client.ts";
import { LOCALE_CHANGED, type Locale } from "./locales.ts";

export function useLocale(): Locale {
  const [locale, setLocale] = useState<Locale>("vi");
  useEffect(() => {
    const update = () => setLocale(currentLocale());
    update();
    window.addEventListener(LOCALE_CHANGED, update);
    return () => window.removeEventListener(LOCALE_CHANGED, update);
  }, []);
  return locale;
}
