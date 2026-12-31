"use client"

import { Trash } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import React from "react"

import { applyPromotions } from "@lib/data/cart"
import { convertToLocale } from "@lib/util/money"
import { Badge, Input } from "@modules/common/components/ui"
import ErrorMessage from "../error-message"
import { SubmitButton } from "../submit-button"

type DiscountCodeProps = {
  cart: HttpTypes.StoreCart
}

const DiscountCode: React.FC<DiscountCodeProps> = ({ cart }) => {
  const [isOpen, setIsOpen] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState("")

  const { promotions = [] } = cart

  const removePromotionCode = async (code: string) => {
    const validPromotions = promotions.filter(
      (promotion) => promotion.code !== code
    )

    await applyPromotions(
      validPromotions.filter((p) => p.code !== undefined).map((p) => p.code!)
    )
  }

  const addPromotionCode = async (formData: FormData) => {
    setErrorMessage("")

    const code = formData.get("code")?.toString().trim()
    if (!code) {
      return
    }

    const input = document.getElementById("promotion-input") as HTMLInputElement
    const codes = promotions
      .filter((p) => p.code !== undefined)
      .map((p) => p.code!)
    codes.push(code)

    try {
      await applyPromotions(codes)
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : String(e))
    }

    if (input) {
      input.value = ""
    }
  }

  return (
    <div className="w-full flex flex-col gap-3">
      <form action={(a) => void addPromotionCode(a)} className="w-full">
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          type="button"
          aria-expanded={isOpen}
          className="inline-flex min-h-[36px] items-center text-sm font-medium text-accent hover:text-accent-hover underline-offset-4 hover:underline"
          data-testid="add-discount-button"
        >
          {isOpen ? "Hide promotion code" : "Add promotion code"}
        </button>

        {isOpen && (
          <div className="mt-2 flex flex-col gap-2">
            <div className="flex w-full items-end gap-2">
              <Input
                label="Promotion code"
                id="promotion-input"
                name="code"
                type="text"
                autoComplete="off"
                data-testid="discount-input"
              />
              <SubmitButton
                variant="secondary"
                size="large"
                className="shrink-0"
                data-testid="discount-apply-button"
              >
                Apply
              </SubmitButton>
            </div>

            <ErrorMessage
              error={errorMessage}
              data-testid="discount-error-message"
            />
          </div>
        )}
      </form>

      {promotions.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
            Applied promotions
          </p>
          {promotions.map((promotion) => (
            <div
              key={promotion.id}
              className="flex items-center justify-between gap-2 text-sm"
              data-testid="discount-row"
            >
              <span className="flex min-w-0 items-center gap-1.5" data-testid="discount-code">
                <Badge color={promotion.is_automatic ? "green" : "grey"}>
                  {promotion.code}
                </Badge>
                {promotion.application_method?.value !== undefined &&
                  promotion.application_method.currency_code !== undefined && (
                    <span className="text-xs text-ink-secondary tabular-nums">
                      (
                      {promotion.application_method.type === "percentage"
                        ? `${promotion.application_method.value}%`
                        : convertToLocale({
                            amount: +promotion.application_method.value,
                            currency_code:
                              promotion.application_method.currency_code,
                          })}
                      )
                    </span>
                  )}
              </span>
              {!promotion.is_automatic && (
                <button
                  type="button"
                  aria-label={`Remove promotion code ${promotion.code ?? ""}`}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-ink-muted hover:bg-canvas hover:text-status-error-fg transition-colors"
                  onClick={() => {
                    if (promotion.code) {
                      void removePromotionCode(promotion.code)
                    }
                  }}
                  data-testid="remove-discount-button"
                >
                  <Trash className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default DiscountCode
