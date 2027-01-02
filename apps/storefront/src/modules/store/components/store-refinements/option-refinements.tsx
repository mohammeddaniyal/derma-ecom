"use client"

import * as Accordion from "@radix-ui/react-accordion"
import { ChevronDownMini } from "@medusajs/icons"
import clsx from "clsx"
import { useState } from "react"
import { useRefinementList } from "react-instantsearch"

import { OPTION_VALUES_ATTRIBUTE } from "./attributes"

const FACET_LIMIT = 200

type OptionGroup = {
  title: string
  values: {
    label: string
    value: string
    count: number
    isRefined: boolean
  }[]
}

function groupItems(
  items: ReturnType<typeof useRefinementList>["items"]
): OptionGroup[] {
  const groups = new Map<string, OptionGroup>()

  for (const item of items) {
    const separator = item.label.indexOf(":")

    if (separator < 1) {
      continue
    }

    const title = item.label.slice(0, separator)
    const label = item.label.slice(separator + 1)

    if (!groups.has(title)) {
      groups.set(title, { title, values: [] })
    }

    groups.get(title)!.values.push({
      label,
      value: item.value,
      count: item.count,
      isRefined: item.isRefined,
    })
  }

  return Array.from(groups.values())
}

const OptionRefinements = () => {
  const { items, refine } = useRefinementList({
    attribute: OPTION_VALUES_ATTRIBUTE,
    limit: FACET_LIMIT,
    sortBy: ["name:asc"],
    operator: "and",
  })
  const [closedGroups, setClosedGroups] = useState<string[]>([])

  const groups = groupItems(items)

  if (!groups.length) {
    return null
  }

  return (
    <Accordion.Root
      type="multiple"
      value={groups
        .map((group) => group.title)
        .filter((title) => !closedGroups.includes(title))}
      onValueChange={(openTitles) =>
        setClosedGroups(
          groups
            .map((group) => group.title)
            .filter((title) => !openTitles.includes(title))
        )
      }
      className="flex flex-col divide-y divide-line border-y border-line"
    >
      {groups.map((group) => {
        const isOpen = !closedGroups.includes(group.title)
        const selectedCount = group.values.filter(
          (value) => value.isRefined
        ).length

        return (
          <Accordion.Item
            key={group.title}
            value={group.title}
            className="overflow-hidden"
          >
            <Accordion.Header asChild>
              <h2 className="m-0 flex w-full">
                <Accordion.Trigger className="flex min-h-[48px] w-full items-center justify-between py-2.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent">
                  <span className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
                      {group.title}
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
                      { "rotate-180": isOpen }
                    )}
                  >
                    <ChevronDownMini />
                  </span>
                </Accordion.Trigger>
              </h2>
            </Accordion.Header>
            <Accordion.Content className="pb-4 pt-1">
              <div className="flex flex-wrap gap-2">
                {group.values.map((value) => (
                  <button
                    key={value.value}
                    type="button"
                    onClick={() => refine(value.value)}
                    aria-pressed={value.isRefined}
                    className={clsx(
                      "inline-flex min-h-[40px] items-center gap-x-1.5 rounded-md border px-3 text-xs font-medium transition-colors duration-150 motion-reduce:transition-none",
                      {
                        "border-accent bg-accent-tint text-accent-ink":
                          value.isRefined,
                        "border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink":
                          !value.isRefined,
                      }
                    )}
                    data-testid="option-refinement"
                  >
                    <span>{value.label}</span>
                    <span
                      className={clsx("tabular-nums", {
                        "text-accent-ink/80": value.isRefined,
                        "text-ink-muted": !value.isRefined,
                      })}
                    >
                      ({value.count})
                    </span>
                  </button>
                ))}
              </div>
            </Accordion.Content>
          </Accordion.Item>
        )
      })}
    </Accordion.Root>
  )
}

export default OptionRefinements
