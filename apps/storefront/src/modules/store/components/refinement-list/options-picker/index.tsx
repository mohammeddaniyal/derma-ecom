"use client"

import * as Accordion from "@radix-ui/react-accordion"
import { ChevronDownMini } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import clsx from "clsx"
import { useEffect, useState } from "react"

import { sdk } from "@lib/config"

type OptionsPickerProps = {
  selectedValueIds: string[]
  setOptionValueIds: (valueIds: string[]) => void
}

const OptionsPicker = ({
  selectedValueIds,
  setOptionValueIds,
}: OptionsPickerProps) => {
  const [options, setOptions] = useState<HttpTypes.StoreProductOption[]>([])
  const [openItems, setOpenItems] = useState<string[]>([])

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const response = await sdk.client.fetch<{
          product_options?: HttpTypes.StoreProductOption[]
        }>("/store/product-options", {
          method: "GET",
          query: {
            is_exclusive: false,
            fields: "*values",
          },
        })

        if (response?.product_options) {
          setOptions(response.product_options)
          setOpenItems(response.product_options.map((option) => option.id))
        }
      } catch (error) {
        console.error("Failed to fetch product options", error)
      }
    }

    fetchOptions()
  }, [])

  if (!options.length) {
    return null
  }

  return (
    <div className="flex flex-col gap-y-3">
      <Accordion.Root
        type="multiple"
        value={openItems}
        onValueChange={(values) => setOpenItems(values as string[])}
        className="flex flex-col divide-y divide-line border-y border-line"
      >
        {options.map((option) => {
          const values =
            option.values
              ?.map((value) => ({
                id: value.id,
                label: value.value,
              }))
              .filter(
                (value): value is { id: string; label: string } =>
                  !!value.id && !!value.label
              ) || []

          if (!values.length) {
            return null
          }

          const toggleValue = (valueId: string) => {
            const isSelected = selectedValueIds.includes(valueId)
            const nextSelections = isSelected
              ? selectedValueIds.filter((id) => id !== valueId)
              : [...selectedValueIds, valueId]

            setOptionValueIds(Array.from(new Set(nextSelections)))
          }

          const isOpen = openItems.includes(option.id)
          const selectedCount = values.filter((value) =>
            selectedValueIds.includes(value.id)
          ).length

          return (
            <Accordion.Item
              key={option.id}
              value={option.id}
              className="overflow-hidden"
            >
              <Accordion.Header asChild>
                <h2 className="m-0 flex w-full">
                  <Accordion.Trigger className="flex min-h-[48px] w-full items-center justify-between py-2.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent">
                    <span className="flex items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
                        {option.title || "Option"}
                      </span>
                      {selectedCount > 0 && (
                        <span className="text-xs font-medium text-accent-ink tabular-nums">
                          ({selectedCount})
                        </span>
                      )}
                    </span>
                    <span
                      aria-hidden="true"
                      className={clsx(
                        "flex h-7 w-7 items-center justify-center text-ink-muted transition-transform duration-150 motion-reduce:transition-none",
                        {
                          "rotate-180": isOpen,
                        }
                      )}
                    >
                      <ChevronDownMini />
                    </span>
                  </Accordion.Trigger>
                </h2>
              </Accordion.Header>
              <Accordion.Content className="pb-4 pt-1">
                <div className="flex flex-wrap gap-2">
                  {values.map((value) => {
                    const isSelected = selectedValueIds.includes(value.id)

                    return (
                      <button
                        key={value.id}
                        type="button"
                        onClick={() => toggleValue(value.id)}
                        className={clsx(
                          "inline-flex min-h-[40px] items-center rounded-md border px-3 text-xs font-medium transition-colors duration-150 motion-reduce:transition-none",
                          {
                            "border-accent bg-accent-tint text-accent-ink":
                              isSelected,
                            "border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink":
                              !isSelected,
                          }
                        )}
                        aria-pressed={isSelected}
                      >
                        {value.label}
                      </button>
                    )
                  })}
                </div>
              </Accordion.Content>
            </Accordion.Item>
          )
        })}
      </Accordion.Root>
    </div>
  )
}

export default OptionsPicker
