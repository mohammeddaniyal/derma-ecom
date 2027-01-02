import { Label, RadioGroup, Text, clx } from "@modules/common/components/ui"
import { useId } from "react"

type FilterRadioGroupProps = {
  title: string
  items: {
    value: string
    label: string
  }[]
  value: string
  handleChange: (value: string) => void
  "data-testid"?: string
}

const FilterRadioGroup = ({
  title,
  items,
  value,
  handleChange,
  "data-testid": dataTestId,
}: FilterRadioGroupProps) => {
  const groupId = useId()
  const groupName = `filter-${groupId}`

  return (
    <fieldset className="flex flex-col gap-y-2">
      <legend className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted mb-1">
        {title}
      </legend>
      <RadioGroup className="gap-0.5" data-testid={dataTestId}>
        {items?.map((item, idx) => {
          const inputId = `${groupId}-${idx}`
          const isSelected = item.value === value

          return (
            <div key={item.value} className="relative">
              <RadioGroup.Item
                checked={isSelected}
                onChange={() => handleChange(item.value)}
                name={groupName}
                className="sr-only peer"
                id={inputId}
                value={item.value}
              />
              <Label
                htmlFor={inputId}
                className={clx(
                  "flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-md px-2 text-sm font-normal transition-colors motion-reduce:transition-none hover:bg-surface peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
                  isSelected
                    ? "bg-accent-tint font-medium text-accent-ink"
                    : "text-ink-secondary"
                )}
                data-testid="radio-label"
                data-active={isSelected}
              >
                <span
                  aria-hidden="true"
                  className={clx(
                    "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                    isSelected
                      ? "border-accent bg-accent"
                      : "border-line-strong bg-canvas"
                  )}
                >
                  {isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </span>
                <Text as="span" className="text-sm leading-5">
                  {item.label}
                </Text>
              </Label>
            </div>
          )
        })}
      </RadioGroup>
    </fieldset>
  )
}

export default FilterRadioGroup
