"use client"

import { Button, ButtonSize, ButtonVariant } from "@modules/common/components/ui"
import React from "react"
import { useFormStatus } from "react-dom"

export function SubmitButton({
  children,
  variant = "accent",
  size = "medium",
  className,
  "data-testid": dataTestId,
}: {
  children: React.ReactNode
  variant?: ButtonVariant | null
  size?: ButtonSize
  className?: string
  "data-testid"?: string
}) {
  const { pending } = useFormStatus()

  return (
    <Button
      size={size}
      className={className}
      type="submit"
      isLoading={pending}
      variant={variant || "accent"}
      data-testid={dataTestId}
    >
      {children}
    </Button>
  )
}
