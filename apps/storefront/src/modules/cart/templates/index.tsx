import { HttpTypes } from "@medusajs/types"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import ItemsTemplate from "./items"
import Summary from "./summary"

const CartTemplate = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  return (
    <div className="content-container py-8 md:py-12" data-testid="cart-container">
      {cart?.items?.length ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-12">
          <div className="flex flex-col gap-6 min-w-0">
            <ItemsTemplate cart={cart} />
            {!customer && <SignInPrompt />}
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
