import { convertToLocale } from "@lib/util/money"
import { formatDayRange, StorePolicies } from "@lib/util/store-policies"

export const formatShippingRate = (rate: number, currencyCode: string) =>
  rate === 0
    ? "Free"
    : convertToLocale({ amount: rate, currency_code: currencyCode })

export const PolicyPage = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => (
  <article
    className="content-container py-10 md:py-16"
    data-testid="policy-page"
  >
    <div className="mx-auto max-w-[720px]">
      <header className="mb-8 border-b border-line pb-5">
        <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink md:text-[34px]">
          {title}
        </h1>
      </header>
      <div className="flex flex-col gap-5 text-[15px] leading-7 text-ink-secondary sm:text-base">
        {children}
      </div>
    </div>
  </article>
)

export const PoliciesUnavailable = () => (
  <div className="rounded-lg border border-line bg-surface p-5 text-sm leading-6 text-ink-secondary">
    Policy details for this region have not been published yet. Final terms will
    be added prior to launch.
  </div>
)

export const ShippingSummary = ({
  policies,
  currencyCode,
}: {
  policies: StorePolicies
  currencyCode: string
}) => (
  <dl className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border border-line bg-surface p-5 sm:grid-cols-[auto_1fr]">
    <dt className="text-sm font-medium text-ink-muted">Shipping rate</dt>
    <dd className="text-sm font-medium text-ink tabular-nums">
      {formatShippingRate(policies.shippingRate, currencyCode)}
    </dd>
    <dt className="text-sm font-medium text-ink-muted">Processing time</dt>
    <dd className="text-sm font-medium text-ink">
      {formatDayRange(policies.handlingDays)} business days
    </dd>
    <dt className="text-sm font-medium text-ink-muted">Delivery time</dt>
    <dd className="text-sm font-medium text-ink">
      {formatDayRange(policies.transitDays)} business days after dispatch
    </dd>
  </dl>
)

export const PlaceholderNotice = () => (
  <div
    className="rounded-lg border border-status-warning-border bg-status-warning-bg px-4 py-3 text-sm leading-6 text-status-warning-fg"
    data-testid="policy-placeholder"
  >
    Draft template — final store policies require owner review and confirmation
    before launch.
  </div>
)
