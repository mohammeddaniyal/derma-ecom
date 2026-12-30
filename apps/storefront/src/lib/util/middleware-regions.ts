const TRANSIENT_STATUS_CODES = new Set([502, 503, 504])

export class BackendUnavailableError extends Error {
  readonly backendUrl: string
  readonly reason: string
  readonly status?: number

  constructor({
    backendUrl,
    reason,
    status,
    cause,
  }: {
    backendUrl: string
    reason: string
    status?: number
    cause?: unknown
  }) {
    super(
      `Unable to fetch regions from Medusa backend at ${backendUrl} (${reason}). ` +
        `Ensure the backend is running and ${backendUrl}/health responds with 200.`
    )
    this.name = "BackendUnavailableError"
    this.backendUrl = backendUrl
    this.reason = reason
    this.status = status
    if (cause !== undefined) {
      this.cause = cause
    }
  }
}

export function isTransientFetchError(error: unknown): boolean {
  if (error instanceof TypeError) {
    return true
  }
  if (error instanceof Error && error.cause && typeof error.cause === "object") {
    const code = (error.cause as { code?: unknown }).code
    return (
      code === "ECONNREFUSED" ||
      code === "ECONNRESET" ||
      code === "ETIMEDOUT" ||
      code === "EAI_AGAIN"
    )
  }
  return false
}

export type FetchRegionsOptions = {
  backendUrl: string
  maxAttempts?: number
  retryDelayMs?: number
  sleep?: (ms: number) => Promise<void>
}

const defaultSleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * Fetches `/store/regions` with at most one bounded retry for transient
 * transport errors (e.g. backend cold-start ECONNREFUSED) or 502/503/504.
 * Auth/client errors (401, 403, 404, etc.) fail immediately without retrying.
 */
export async function fetchRegionsWithRetry<T = unknown>(
  fetchFn: typeof fetch,
  url: string,
  init: RequestInit,
  options: FetchRegionsOptions
): Promise<T> {
  const {
    backendUrl,
    maxAttempts = 2,
    retryDelayMs = 400,
    sleep = defaultSleep,
  } = options

  let lastError: unknown

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetchFn(url, init)

      if (response.ok) {
        return (await response.json()) as T
      }

      const reason = `HTTP ${response.status}`
      const err = new BackendUnavailableError({
        backendUrl,
        reason,
        status: response.status,
      })

      if (
        attempt < maxAttempts &&
        TRANSIENT_STATUS_CODES.has(response.status)
      ) {
        lastError = err
        await sleep(retryDelayMs)
        continue
      }

      throw err
    } catch (error) {
      if (error instanceof BackendUnavailableError) {
        throw error
      }

      const causeCode =
        error instanceof Error &&
        error.cause &&
        typeof error.cause === "object" &&
        "code" in error.cause
          ? String((error.cause as { code?: unknown }).code)
          : undefined
      const detail =
        error instanceof Error ? error.message : String(error)
      const reason = causeCode ? `${detail} [${causeCode}]` : detail

      lastError = new BackendUnavailableError({
        backendUrl,
        reason,
        cause: error,
      })

      if (attempt < maxAttempts && isTransientFetchError(error)) {
        await sleep(retryDelayMs)
        continue
      }

      throw lastError
    }
  }

  throw lastError
}

/**
 * Returns the cached non-empty region map during a transient backend outage.
 * When no valid regions are cached, rethrows instead of falling back to an
 * arbitrary/incorrect region.
 */
export function resolveRegionCacheOnError<T>(
  cachedRegionMap: Map<string, T>,
  error: unknown
): Map<string, T> {
  if (cachedRegionMap.size > 0) {
    return cachedRegionMap
  }
  throw error
}
