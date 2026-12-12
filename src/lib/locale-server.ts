import { cookies } from "next/headers";
import { resolveLocale, type Locale } from "./i18n";

export const LANG_COOKIE_NAME = "bapv_lang";

export async function getRequestLocale(
  searchParams?: Promise<Record<string, string | string[] | undefined>>,
): Promise<Locale> {
  if (searchParams) {
    const resolved = await searchParams;
    const rawParam = resolved?.lang;
    const paramStr = Array.isArray(rawParam) ? rawParam[0] : rawParam;
    if (paramStr === "mr" || paramStr === "en") {
      return paramStr;
    }
  }
  const store = await cookies();
  return resolveLocale(store.get(LANG_COOKIE_NAME)?.value);
}
