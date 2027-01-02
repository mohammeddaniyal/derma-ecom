"use client"

import Image from "next/image"
import type { Hit as HitType } from "instantsearch.js"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import PlaceholderImage from "@modules/common/icons/placeholder-image"
import { Text } from "@modules/common/components/ui"
import HitPrice, { HitPricing } from "@modules/store/components/store-hits/price"

export type ProductHit = HitType<
  {
    title: string | null
    handle: string | null
    thumbnail: string | null
  } & HitPricing
>

type SearchHitProps = {
  hit: ProductHit
  currencyCode: string
  onNavigate?: () => void
}

const SearchHit = ({ hit, currencyCode, onNavigate }: SearchHitProps) => {
  if (!hit.handle) {
    return null
  }

  return (
    <li>
      <LocalizedClientLink
        href={`/products/${hit.handle}`}
        onClick={onNavigate}
        className="flex min-h-[68px] items-center gap-x-4 px-4 py-2.5 hover:bg-surface transition-colors"
        data-testid="search-hit-link"
      >
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md border border-line/70 bg-frame">
          {hit.thumbnail ? (
            <Image
              src={hit.thumbnail}
              alt=""
              fill
              quality={75}
              sizes="56px"
              className="object-contain p-1 object-center"
              draggable={false}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-ink-muted">
              <PlaceholderImage size={20} />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-0.5 min-w-0 flex-1">
          <Text as="span" className="text-sm font-medium text-ink line-clamp-2">
            {hit.title}
          </Text>
          <div className="text-xs tabular-nums">
            <HitPrice hit={hit} currencyCode={currencyCode} />
          </div>
        </div>
      </LocalizedClientLink>
    </li>
  )
}

export default SearchHit
