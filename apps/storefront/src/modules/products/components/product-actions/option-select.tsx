import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"
import React from "react"

type OptionSelectProps = {
  option: HttpTypes.StoreProductOption
  current: string | undefined
  updateOption: (optionId: string, value: string) => void
  isValueAvailable?: (value: string) => boolean
  title: string
  name: string
  disabled: boolean
  "data-testid"?: string
}

const OptionSelect: React.FC<OptionSelectProps> = ({
  option,
  current,
  updateOption,
  isValueAvailable,
  title,
  name,
  "data-testid": dataTestId,
  disabled,
}) => {
  const values = (option.values ?? [])
    .map((v) => v.value)
    .filter((v): v is string => Boolean(v))

  return (
    <fieldset className="flex flex-col gap-2.5" disabled={disabled}>
      <legend className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted mb-0.5">
        <span>{title}</span>
        {current && (
          <span className="font-medium normal-case tracking-normal text-ink">
            {current}
          </span>
        )}
      </legend>
      <div className="flex flex-wrap gap-2" data-testid={dataTestId}>
        {values.map((v) => {
          const id = `${name}-${v}`.replace(/[^A-Za-z0-9_-]/g, "-")
          const isSelected = v === current
          const available = isValueAvailable ? isValueAvailable(v) : true

          return (
            <div key={v} className="relative">
              <input
                type="radio"
                id={id}
                name={name}
                value={v}
                checked={isSelected}
                onChange={() => updateOption(option.id, v)}
                aria-label={available ? v : `${v} (unavailable)`}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                className={clx(
                  "inline-flex min-h-[44px] min-w-[52px] cursor-pointer items-center justify-center rounded-md border px-3.5 text-sm font-medium transition-colors duration-150 motion-reduce:transition-none peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-disabled:cursor-not-allowed peer-disabled:opacity-60",
                  isSelected
                    ? "border-accent bg-accent-tint text-accent-ink"
                    : available
                    ? "border-line-strong/60 bg-canvas text-ink hover:border-ink"
                    : "border-dashed border-line bg-surface text-ink-muted line-through hover:border-line-strong"
                )}
                data-testid="option-button"
                data-available={available}
              >
                {v}
              </label>
            </div>
          )
        })}
      </div>
    </fieldset>
  )
}

export default OptionSelect
