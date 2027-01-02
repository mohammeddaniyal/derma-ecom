/**
 * Safely formats a date/timestamp value for order and payment displays.
 * Returns `null` when the value is missing or cannot be parsed into a valid Date
 * so UI components never throw or render "Invalid Date".
 */
export function formatSafeDateTime(
  value: string | Date | null | undefined,
  locale = "en-IN"
): string | null {
  if (!value) {
    return null
  }
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) {
    return null
  }
  return date.toLocaleString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export function formatSafeDate(
  value: string | Date | null | undefined,
  locale = "en-IN"
): string | null {
  if (!value) {
    return null
  }
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) {
    return null
  }
  return date.toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}
