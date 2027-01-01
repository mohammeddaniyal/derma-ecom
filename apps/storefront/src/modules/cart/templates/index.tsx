import { HttpTypes } from "@medusajs/types"
import ProductPreview from "@modules/products/components/product-preview"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import ItemsTemplate from "./items"
import Summary from "./summary"

const CartTemplate = ({
  cart,
  customer,
  suggestedProducts = [],
  region,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
  suggestedProducts?: HttpTypes.StoreProduct[]
  region?: HttpTypes.StoreRegion
}) => {
  return (
    <div className="content-container py-8 md:py-12" data-testid="cart-container">
      {cart?.items?.length ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-12">
          <div className="flex flex-col gap-6 min-w-0">
            <ItemsTemplate cart={cart} />
            {!customer && <SignInPrompt />}

            {suggestedProducts.length > 0 && region && (
              <section
                aria-labelledby="cart-cross-sell-heading"
                className="border-t border-line pt-8"
                data-testid="cart-routine-cross-sell"
              >
                <h2
                  id="cart-cross-sell-heading"
                  className="mb-5 font-display text-lg font-semibold tracking-[-0.01em] text-ink"
                >
                  Complete your routine
                </h2>
                <ul className="grid grid-cols-2 gap-4 sm:max-w-lg sm:gap-5">
                  {suggestedProducts.map((product) => (
                    <li key={product.id} className="h-full">
                      <ProductPreview product={product} region={region} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
          {cart.region && (
            <aside
              aria-label="Order summary"
              className="rounded-xl border border-line bg-surface p-5 sm:p-6 lg:sticky lg:top-20"
            >
              <Summary cart={cart} />
            </aside>
          )}
        </div>
      ) : (
        <EmptyCartMessage />
      )}
    </div>
  )
}

export default CartTemplate
