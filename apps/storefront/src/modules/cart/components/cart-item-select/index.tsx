"use client"

import { clx } from "@modules/common/components/ui"
import ChevronDown from "@modules/common/icons/chevron-down"
import {
  SelectHTMLAttributes,
  forwardRef,
  useImperativeHandle,
  useRef,
} from "react"

type NativeSelectProps = {
  placeholder?: string
  errors?: Record<string, unknown>
  touched?: Record<string, unknown>
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, "size">

const CartItemSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(
  ({ placeholder = "Qty", className, children, ...props }, ref) => {
    const innerRef = useRef<HTMLSelectElement>(null)

    useImperativeHandle<HTMLSelectElement | null, HTMLSelectElement | null>(
      ref,
      () => innerRef.current
    )

    return (
      <div
        className={clx(
          "relative inline-flex h-11 w-[72px] items-center rounded-md border border-line-strong/70 bg-canvas text-ink transition-colors hover:border-ink-secondary focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
          className
        )}
      >
        <select
          ref={innerRef}
          {...props}
          className="h-full w-full appearance-none bg-transparent border-none pl-3 pr-7 text-base font-medium tabular-nums outline-none sm:text-sm disabled:opacity-50"
        >
          <option disabled value="">
            {placeholder}
          </option>
          {children}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 flex items-center text-ink-secondary"
        >
          <ChevronDown size={14} />
        </span>
      </div>
    )
  }
)

CartItemSelect.displayName = "CartItemSelect"

export default CartItemSelect
