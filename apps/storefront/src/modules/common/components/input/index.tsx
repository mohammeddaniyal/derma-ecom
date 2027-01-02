"use client"

import { Label, clx } from "@modules/common/components/ui"
import React, { useId, useImperativeHandle, useState } from "react"

import Eye from "@modules/common/icons/eye"
import EyeOff from "@modules/common/icons/eye-off"

type InputProps = Omit<
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
  "placeholder"
> & {
  label: string
  errors?: Record<string, unknown>
  touched?: Record<string, unknown>
  name: string
  topLabel?: string
  placeholder?: string
  helperText?: string
  errorMessage?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      type,
      name,
      id,
      label,
      touched: _touched,
      errors: _errors,
      required,
      topLabel,
      placeholder,
      helperText,
      errorMessage,
      className,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref
  ) => {
    const inputRef = React.useRef<HTMLInputElement>(null)
    const generatedId = useId()
    const inputId = id ?? generatedId
    const helperId = helperText ? `${inputId}-helper` : undefined
    const errorId = errorMessage ? `${inputId}-error` : undefined
    const describedBy =
      [ariaDescribedBy, helperId, errorId].filter(Boolean).join(" ") || undefined

    const [showPassword, setShowPassword] = useState(false)
    const isPassword = type === "password"
    const resolvedType = isPassword && showPassword ? "text" : type

    useImperativeHandle(ref, () => inputRef.current!)

    const visibleLabel = topLabel || label

    return (
      <div className="flex flex-col gap-1.5 w-full">
        <Label htmlFor={inputId} className="text-sm font-medium text-ink-secondary">
          {visibleLabel}
          {required && (
            <span className="ml-0.5 text-status-error-fg" aria-hidden="true">
              *
            </span>
          )}
        </Label>
        {helperText && (
          <p id={helperId} className="text-xs text-ink-muted">
            {helperText}
          </p>
        )}
        <div className="relative w-full">
          <input
            id={inputId}
            type={resolvedType}
            name={name}
            placeholder={placeholder}
            required={required}
            aria-invalid={errorMessage ? true : ariaInvalid}
            aria-describedby={describedBy}
            className={clx(
              "block w-full min-h-[48px] h-12 rounded-md border border-line-strong bg-canvas px-3.5 py-2.5 text-base md:text-sm text-ink placeholder:text-ink-muted transition-colors motion-reduce:transition-none hover:border-ink-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-status-error-fg",
              isPassword && "pr-12",
              className
            )}
            {...props}
            ref={inputRef}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-ink-secondary hover:bg-surface hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
            >
              {showPassword ? <Eye /> : <EyeOff />}
            </button>
          )}
        </div>
        {errorMessage && (
          <p id={errorId} role="alert" className="text-xs text-status-error-fg">
            {errorMessage}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = "Input"

export default Input
