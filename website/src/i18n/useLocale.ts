import { useEffect, useState } from "react";
import { currentLocale } from "./client.ts";
import type { Locale } from "./locales.ts";

/** For isolated interactive fixtures that do not receive host props. */
export function useLocale(): Locale {
  const [locale, setLocale] = useState<Locale>("vi");
  useEffect(() => setLocale(currentLocale()), []);
  return locale;
}
