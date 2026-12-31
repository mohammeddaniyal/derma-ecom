import { ChevronUpDown } from "@medusajs/icons"
import { Label, clx } from "@modules/common/components/ui"
import {
  SelectHTMLAttributes,
  forwardRef,
  useId,
  useImperativeHandle,
  useRef,
} from "react"

export type NativeSelectProps = {
  placeholder?: string
  label?: string
  errors?: Record<string, unknown>
  touched?: Record<string, unknown>
} & SelectHTMLAttributes<HTMLSelectElement>

const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(
  (
    {
      placeholder = "Select...",
      label,
      id,
      required,
      defaultValue,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const innerRef = useRef<HTMLSelectElement>(null)
    const generatedId = useId()
    const selectId = id ?? generatedId

    useImperativeHandle<HTMLSelectElement | null, HTMLSelectElement | null>(
      ref,
      () => innerRef.current
    )

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <Label
            htmlFor={selectId}
            className="text-sm font-medium text-ink-secondary"
          >
            {label}
            {required && (
              <span className="ml-0.5 text-status-error-fg" aria-hidden="true">
                *
              </span>
            )}
          </Label>
        )}
        <div
          className={clx(
            "relative flex min-h-[48px] h-12 items-center rounded-md border border-line-strong bg-canvas text-base text-ink transition-colors hover:border-ink-secondary focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent md:text-sm",
            className
          )}
        >
          <select
            id={selectId}
            ref={innerRef}
            required={required}
            defaultValue={defaultValue}
            {...props}
            className="h-full flex-1 appearance-none bg-transparent border-none pl-3.5 pr-10 text-base text-ink outline-none md:text-sm disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option disabled value="">
              {placeholder}
            </option>
            {children}
          </select>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 inset-y-0 flex items-center text-ink-secondary"
          >
            <ChevronUpDown />
          </span>
        </div>
      </div>
    )
  }
)

NativeSelect.displayName = "NativeSelect"

export default NativeSelect
