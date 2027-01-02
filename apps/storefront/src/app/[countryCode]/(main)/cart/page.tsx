import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import CartTemplate from "@modules/cart/templates"
import { HttpTypes } from "@medusajs/types"
import { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "Cart",
  description: "View your cart",
}

export default async function Cart(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const cart = await retrieveCart().catch((error) => {
    console.error(error)
    return notFound()
  })

  const [customer, region] = await Promise.all([
    retrieveCustomer(),
    getRegion(countryCode),
  ])

  let suggestedProducts: HttpTypes.StoreProduct[] = []
  if (cart?.items?.length && region) {
    const cartProductIds = new Set(
      cart.items.map((item) => item.product_id).filter(Boolean)
    )
    suggestedProducts = await listProducts({
      regionId: region.id,
      queryParams: {
        limit: 8,
        fields: "*variants.calculated_price,+variants.inventory_quantity,*tags",
      },
    })
      .then(({ response }) =>
        (response.products ?? [])
          .filter((product) => !cartProductIds.has(product.id))
          .slice(0, 2)
      )
      .catch(() => [])
  }

  return (
    <CartTemplate
      cart={cart}
      customer={customer}
      suggestedProducts={suggestedProducts}
      region={region ?? undefined}
    />
  )
}
