"use client"

import clsx from "clsx"
import { useId } from "react"
import { useRefinementList } from "react-instantsearch"

import { groupLabelFacets } from "@lib/util/label-facets"

type RefinementGroupProps = {
  attribute: string
  title: string
  groupByPrefix?: boolean
}

const RefinementGroup = ({
  attribute,
  title,
  groupByPrefix = false,
}: RefinementGroupProps) => {
  const idPrefix = useId()
  const { items, refine } = useRefinementList({
    attribute,
    limit: 30,
    sortBy: ["count:desc", "name:asc"],
  })

  if (!items.length) {
    return null
  }

  const groups = groupByPrefix
    ? groupLabelFacets(items)
    : [{ key: attribute, title, items }]

  if (!groups.length) {
    return null
  }

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <fieldset key={group.key} className="flex flex-col gap-y-2">
          <legend className="mb-1 text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
            {group.title}
          </legend>
          <ul className="flex flex-col gap-y-0.5">
            {group.items.map((item, idx) => {
              const inputId = `${idPrefix}-${group.key}-${idx}`

              return (
                <li key={item.value}>
                  <label
                    htmlFor={inputId}
                    className="flex min-h-[44px] cursor-pointer items-center gap-x-2.5 rounded-md px-2 transition-colors hover:bg-surface"
                  >
                    <input
                      id={inputId}
                      name={`refinement-${attribute}`}
                      type="checkbox"
                      checked={item.isRefined}
                      onChange={() => refine(item.value)}
                      className="h-4 w-4 shrink-0 rounded border-line-strong accent-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      data-testid={`refinement-${attribute}`}
                    />
                    <span
                      className={clsx("min-w-0 flex-1 break-words text-sm", {
                        "font-medium text-ink": item.isRefined,
                        "text-ink-secondary": !item.isRefined,
                      })}
                    >
                      {item.label}
                    </span>
                    <span className="shrink-0 text-xs text-ink-muted tabular-nums">
                      ({item.count})
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        </fieldset>
      ))}
    </div>
  )
}

export default RefinementGroup
