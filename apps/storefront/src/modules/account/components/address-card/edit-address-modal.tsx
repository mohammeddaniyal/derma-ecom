"use client"

import { PencilSquare as Edit, Trash } from "@medusajs/icons"
import React, { useActionState, useState } from "react"

import {
  deleteCustomerAddress,
  updateCustomerAddress,
} from "@lib/data/customer"
import useToggleState from "@lib/hooks/use-toggle-state"
import { HttpTypes } from "@medusajs/types"
import CountrySelect from "@modules/checkout/components/country-select"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import Modal from "@modules/common/components/modal"
import { Button, clx } from "@modules/common/components/ui"
import Spinner from "@modules/common/icons/spinner"

type EditAddressProps = {
  region: HttpTypes.StoreRegion
  address: HttpTypes.StoreCustomerAddress
  isActive?: boolean
}

const EditAddress: React.FC<EditAddressProps> = ({
  region,
  address,
  isActive = false,
}) => {
  const [removing, setRemoving] = useState(false)
  const { state, open, close } = useToggleState(false)
  const regionCountries = region.countries ?? []
  const isSingleCountry = regionCountries.length === 1
  const defaultCountryCode = (
    address.country_code ||
    regionCountries[0]?.iso_2 ||
    "in"
  ).toLowerCase()
  const singleCountryLabel =
    regionCountries[0]?.display_name ||
    regionCountries[0]?.name ||
    defaultCountryCode.toUpperCase()

  const [formState, formAction] = useActionState(
    async (
      prevState: { success: boolean; error: string | null },
      formData: FormData
    ) => {
      const result = await updateCustomerAddress(prevState, formData)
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

  const removeAddress = async () => {
    setRemoving(true)
    await deleteCustomerAddress(address.id)
    setRemoving(false)
  }

  return (
    <>
      <div
        className={clx(
          "flex min-h-[200px] h-full w-full flex-col justify-between rounded-xl border bg-canvas p-5 transition-colors",
          isActive ? "border-accent" : "border-line"
        )}
        data-testid="address-container"
      >
        <div className="flex flex-col gap-1">
          <p
            className="font-display text-base font-semibold text-ink"
            data-testid="address-name"
          >
            {address.first_name} {address.last_name}
          </p>
          {address.company && (
            <p
              className="text-xs text-ink-muted"
              data-testid="address-company"
            >
              {address.company}
            </p>
          )}
          <div className="mt-2 flex flex-col gap-0.5 text-sm text-ink-secondary">
            <span data-testid="address-address">
              {address.address_1}
              {address.address_2 && `, ${address.address_2}`}
            </span>
            <span data-testid="address-postal-city">
              {address.postal_code}, {address.city}
            </span>
            <span data-testid="address-province-country">
              {address.province && `${address.province}, `}
              {address.country_code?.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4 border-t border-line pt-3">
          <button
            type="button"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover transition-colors"
            onClick={open}
            data-testid="address-edit-button"
          >
            <Edit aria-hidden="true" className="h-4 w-4" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-status-error-fg transition-colors"
            onClick={() => void removeAddress()}
            disabled={removing}
            data-testid="address-delete-button"
          >
            {removing ? (
              <Spinner />
            ) : (
              <Trash aria-hidden="true" className="h-4 w-4" />
            )}
            <span>Remove</span>
          </button>
        </div>
      </div>

      <Modal isOpen={state} close={close} data-testid="edit-address-modal">
        <Modal.Title>
          <h2 className="font-display text-xl font-semibold text-ink">
            Edit address
          </h2>
        </Modal.Title>
        <form action={formAction}>
          <input type="hidden" name="addressId" value={address.id} />
          <Modal.Body>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="First name"
                name="first_name"
                required
                autoComplete="given-name"
                defaultValue={address.first_name || undefined}
                data-testid="first-name-input"
              />
              <Input
                label="Last name"
                name="last_name"
                required
                autoComplete="family-name"
                defaultValue={address.last_name || undefined}
                data-testid="last-name-input"
              />
              <div className="sm:col-span-2">
                <Input
                  label="Street address"
                  name="address_1"
                  required
                  autoComplete="address-line1"
                  defaultValue={address.address_1 || undefined}
                  data-testid="address-1-input"
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Apartment, suite, landmark (optional)"
                  name="address_2"
                  autoComplete="address-line2"
                  defaultValue={address.address_2 || undefined}
                  data-testid="address-2-input"
                />
              </div>
              <Input
                label="Postal code"
                name="postal_code"
                required
                inputMode="numeric"
                autoComplete="postal-code"
                defaultValue={address.postal_code || undefined}
                data-testid="postal-code-input"
              />
              <Input
                label="City"
                name="city"
                required
                autoComplete="address-level2"
                defaultValue={address.city || undefined}
                data-testid="city-input"
              />
              <Input
                label="State / Province"
                name="province"
                autoComplete="address-level1"
                defaultValue={address.province || undefined}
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
                  name="country_code"
                  region={region}
                  required
                  autoComplete="country"
                  defaultValue={address.country_code || undefined}
                  data-testid="country-select"
                />
              )}
              <Input
                label="Company (optional)"
                name="company"
                autoComplete="organization"
                defaultValue={address.company || undefined}
                data-testid="company-input"
              />
              <Input
                label="Phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                defaultValue={address.phone || undefined}
                data-testid="phone-input"
              />
            </div>
            <ErrorMessage error={formState.error} />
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
                Save changes
              </SubmitButton>
            </div>
          </Modal.Footer>
        </form>
      </Modal>
    </>
  )
}

export default EditAddress
