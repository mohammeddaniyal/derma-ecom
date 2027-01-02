import {
  createInstantSearchAdapter,
  type MedusaSdkLike,
} from "@medusajs/instantsearch-adapter"
import type { InstantSearchProps } from "react-instantsearch"

import { sdk } from "@lib/config"
import {
  PRODUCT_INDEX_NAME,
  SEARCH_PRICE_CURRENCIES,
  indexedCurrency,
  priceAttribute,
  type PriceField,
} from "@lib/util/search-currency"

export {
  PRODUCT_INDEX_NAME,
  SEARCH_PRICE_CURRENCIES,
  indexedCurrency,
  priceAttribute,
  type PriceField,
}

/**
 * Shared by the navbar search drawer and the store listing. An empty query
 * searches rather than short-circuiting, which is what the listing needs to
 * show every product before anything is refined.
 */
const { searchClient: adapterSearchClient } = createInstantSearchAdapter({
  sdk: sdk as unknown as MedusaSdkLike,
  path: "/store/search",
  additionalSearchParameters: {
    search_options: {
      match_strategy: "last",
    },
  },
  // Range widgets read `facets_stats`, which the adapter only produces for
  // fields listed here. The price fields are declared with a `stats` facet on
  // the index, which is what makes the stats available at all.
  numericAttributes: SEARCH_PRICE_CURRENCIES.flatMap((currency) => [
    `min_price_${currency}`,
    `max_price_${currency}`,
  ]),
})

export const searchClient =
  adapterSearchClient as unknown as InstantSearchProps["searchClient"]
