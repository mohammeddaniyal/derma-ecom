import { getLocale } from "@lib/data/locale-actions"

const LOCALE_COOKIE_NAME = "_medusa_locale"

function getBrowserLocaleCookie(): string | null {
  const prefix = `${LOCALE_COOKIE_NAME}=`
  const match = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(prefix))
  return match ? decodeURIComponent(match.slice(prefix.length)) : null
}

export async function getLocaleHeader() {
  const locale =
    typeof window !== "undefined" ? getBrowserLocaleCookie() : await getLocale()
  return {
    "x-medusa-locale": locale,
  } as const
}
