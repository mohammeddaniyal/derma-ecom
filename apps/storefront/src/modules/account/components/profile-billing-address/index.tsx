"use client"

import React, { useActionState, useMemo } from "react"

import { addCustomerAddress, updateCustomerAddress } from "@lib/data/customer"
import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"
import NativeSelect from "@modules/common/components/native-select"
import AccountInfo from "../account-info"

type MyInformationProps = {
  customer: HttpTypes.StoreCustomer
  regions: HttpTypes.StoreRegion[]
}

const ProfileBillingAddress: React.FC<MyInformationProps> = ({
  customer,
  regions,
}) => {
  const regionOptions = useMemo(() => {
    return (
      regions
        ?.flatMap((region) =>
          (region.countries ?? []).map((country) => ({
            value: country.iso_2?.toLowerCase() ?? "",
            label: country.display_name || country.name || "",
          }))
        )
        .filter((country) => Boolean(country.value)) ?? []
    )
  }, [regions])

  const isSingleCountry = regionOptions.length === 1
  const [successState, setSuccessState] = React.useState(false)

  const billingAddress = customer.addresses?.find(
    (addr) => addr.is_default_billing
  )

  const defaultCountryCode = (
    billingAddress?.country_code ||
    regionOptions[0]?.value ||
    "in"
  ).toLowerCase()

  const initialState: Record<string, unknown> = {
    isDefaultBilling: true,
    isDefaultShipping: false,
    error: false,
    success: false,
  }

  if (billingAddress) {
    initialState.addressId = billingAddress.id
  }

  const [state, formAction] = useActionState(
    async (prevState: Record<string, unknown>, formData: FormData) => {
      const action = billingAddress ? updateCustomerAddress : addCustomerAddress
      const result = await action(prevState, formData)
      if (result.success) {
        setSuccessState(true)
      }
      return result
    },
    initialState
  )

  const clearState = () => {
    setSuccessState(false)
  }

  const currentInfo = useMemo(() => {
    if (!billingAddress) {
      return "No billing address saved"
    }

    const country =
      regionOptions.find(
        (c) => c.value === billingAddress.country_code?.toLowerCase()
      )?.label || billingAddress.country_code?.toUpperCase()

    return (
      <div className="flex flex-col gap-0.5 text-sm text-ink-secondary" data-testid="current-info">
        <span className="font-medium text-ink">
          {billingAddress.first_name} {billingAddress.last_name}
        </span>
        {billingAddress.company && <span>{billingAddress.company}</span>}
        <span>
          {billingAddress.address_1}
          {billingAddress.address_2 ? `, ${billingAddress.address_2}` : ""}
        </span>
        <span>
          {billingAddress.postal_code}, {billingAddress.city}
        </span>
        <span>{country}</span>
      </div>
    )
  }, [billingAddress, regionOptions])

  return (
    <form action={formAction} onReset={() => clearState()} className="w-full">
      <input type="hidden" name="addressId" value={billingAddress?.id ?? ""} />
      <AccountInfo
        label="Billing address"
        currentInfo={currentInfo}
        isSuccess={successState}
        isError={!!state.error}
        clearState={clearState}
        data-testid="account-billing-address-editor"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="First name"
            name="first_name"
            defaultValue={billingAddress?.first_name || undefined}
            required
            data-testid="billing-first-name-input"
          />
          <Input
            label="Last name"
            name="last_name"
            defaultValue={billingAddress?.last_name || undefined}
            required
            data-testid="billing-last-name-input"
          />
          <div className="sm:col-span-2">
            <Input
              label="Street address"
              name="address_1"
              defaultValue={billingAddress?.address_1 || undefined}
              required
              data-testid="billing-address-1-input"
            />
          </div>
          <div className="sm:col-span-2">
            <Input
              label="Apartment, suite, landmark (optional)"
              name="address_2"
              defaultValue={billingAddress?.address_2 || undefined}
              data-testid="billing-address-2-input"
            />
          </div>
          <Input
            label="Postal code"
            name="postal_code"
            inputMode="numeric"
            defaultValue={billingAddress?.postal_code || undefined}
            required
            data-testid="billing-postcal-code-input"
          />
          <Input
            label="City"
            name="city"
            defaultValue={billingAddress?.city || undefined}
            required
            data-testid="billing-city-input"
          />
          <Input
            label="State / Province"
            name="province"
            defaultValue={billingAddress?.province || undefined}
            data-testid="billing-province-input"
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
                {regionOptions[0]?.label || defaultCountryCode.toUpperCase()}
              </div>
            </div>
          ) : (
            <NativeSelect
              label="Country"
              name="country_code"
              defaultValue={billingAddress?.country_code || defaultCountryCode}
              required
              data-testid="billing-country-code-select"
            >
              {regionOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>
          )}
          <Input
            label="Company (optional)"
            name="company"
            defaultValue={billingAddress?.company || undefined}
            data-testid="billing-company-input"
          />
          <Input
            label="Phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            defaultValue={billingAddress?.phone ?? customer?.phone ?? ""}
            data-testid="billing-phone-input"
          />
        </div>
      </AccountInfo>
    </form>
  )
}

export default ProfileBillingAddress
