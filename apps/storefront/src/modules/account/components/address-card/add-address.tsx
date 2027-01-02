"use client"

import { Plus } from "@medusajs/icons"
import { useActionState } from "react"

import { addCustomerAddress } from "@lib/data/customer"
import useToggleState from "@lib/hooks/use-toggle-state"
import { HttpTypes } from "@medusajs/types"
import CountrySelect from "@modules/checkout/components/country-select"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import Modal from "@modules/common/components/modal"
import { Button } from "@modules/common/components/ui"

const AddAddress = ({
  region,
}: {
  region: HttpTypes.StoreRegion
  addresses: HttpTypes.StoreCustomerAddress[]
}) => {
  const { state, open, close } = useToggleState(false)
  const regionCountries = region.countries ?? []
  const isSingleCountry = regionCountries.length === 1
  const defaultCountryCode = (regionCountries[0]?.iso_2 || "in").toLowerCase()
  const singleCountryLabel =
    regionCountries[0]?.display_name ||
    regionCountries[0]?.name ||
    defaultCountryCode.toUpperCase()

  const [formState, formAction] = useActionState(
    async (
      prevState: { success: boolean; error: string | null },
      formData: FormData
    ) => {
      const result = await addCustomerAddress(prevState, formData)
      if (result.success) {
        close()
      }
      return result
    },
    { success: false, error: null } as {
      success: boolean
      error: string | null
    }
  )

  return (
    <>
      <button
        type="button"
        className="flex min-h-[200px] h-full w-full flex-col justify-between rounded-xl border border-dashed border-line-strong bg-surface p-5 text-left transition-colors hover:border-accent hover:bg-accent-tint/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        onClick={open}
        data-testid="add-address-button"
      >
        <span className="font-display text-base font-semibold text-ink">
          New address
        </span>
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-canvas text-ink">
          <Plus aria-hidden="true" />
        </span>
      </button>

      <Modal isOpen={state} close={close} data-testid="add-address-modal">
        <Modal.Title>
          <h2 className="font-display text-xl font-semibold text-ink">
            Add address
          </h2>
        </Modal.Title>
        <form action={formAction}>
          <Modal.Body>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="First name"
                name="first_name"
                required
                autoComplete="given-name"
                data-testid="first-name-input"
              />
              <Input
                label="Last name"
                name="last_name"
                required
                autoComplete="family-name"
                data-testid="last-name-input"
              />
              <div className="sm:col-span-2">
                <Input
                  label="Street address"
                  name="address_1"
                  required
                  autoComplete="address-line1"
                  data-testid="address-1-input"
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Apartment, suite, landmark (optional)"
                  name="address_2"
                  autoComplete="address-line2"
                  data-testid="address-2-input"
                />
              </div>
              <Input
                label="Postal code"
                name="postal_code"
                required
                inputMode="numeric"
                autoComplete="postal-code"
                data-testid="postal-code-input"
              />
              <Input
                label="City"
                name="city"
                required
                autoComplete="address-level2"
                data-testid="city-input"
              />
              <Input
                label="State / Province"
                name="province"
                autoComplete="address-level1"
                data-testid="state-input"
              />
              {isSingleCountry ? (
                <div className="flex w-full flex-col gap-1.5">
                  <span className="text-sm font-medium text-ink-secondary">
                    Country
                  </span>
                  <input
                    type="hidden"
                    name="country_code"
                    value={defaultCountryCode}
                  />
                  <div className="flex min-h-[48px] h-12 items-center rounded-md border border-line bg-surface px-3.5 text-sm text-ink">
                    {singleCountryLabel}
                  </div>
                </div>
              ) : (
                <CountrySelect
                  label="Country"
                  region={region}
                  name="country_code"
                  required
                  autoComplete="country"
                  data-testid="country-select"
                />
              )}
              <Input
                label="Company (optional)"
                name="company"
                autoComplete="organization"
                data-testid="company-input"
              />
              <Input
                label="Phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                data-testid="phone-input"
              />
            </div>
            <ErrorMessage error={formState.error} data-testid="address-error" />
          </Modal.Body>
          <Modal.Footer>
            <div className="mt-6 flex gap-3">
              <Button
                type="reset"
                variant="secondary"
                size="medium"
                onClick={close}
                data-testid="cancel-button"
              >
                Cancel
              </Button>
              <SubmitButton
                variant="accent"
                size="medium"
                data-testid="save-button"
              >
                Save address
              </SubmitButton>
            </div>
          </Modal.Footer>
        </form>
      </Modal>
    </>
  )
}

export default AddAddress
