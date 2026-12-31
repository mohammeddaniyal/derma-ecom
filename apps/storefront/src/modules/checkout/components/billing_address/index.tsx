import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"
import React, { useMemo, useState } from "react"
import CountrySelect from "../country-select"

const BillingAddress = ({ cart }: { cart: HttpTypes.StoreCart | null }) => {
  const regionCountries = useMemo(
    () => cart?.region?.countries ?? [],
    [cart?.region]
  )
  const isSingleCountry = regionCountries.length === 1
  const defaultCountryCode = (
    cart?.billing_address?.country_code ||
    regionCountries[0]?.iso_2 ||
    "in"
  ).toLowerCase()

  const [formData, setFormData] = useState<Record<string, string>>({
    "billing_address.first_name": cart?.billing_address?.first_name || "",
    "billing_address.last_name": cart?.billing_address?.last_name || "",
    "billing_address.address_1": cart?.billing_address?.address_1 || "",
    "billing_address.address_2": cart?.billing_address?.address_2 || "",
    "billing_address.company": cart?.billing_address?.company || "",
    "billing_address.postal_code": cart?.billing_address?.postal_code || "",
    "billing_address.city": cart?.billing_address?.city || "",
    "billing_address.country_code": defaultCountryCode,
    "billing_address.province": cart?.billing_address?.province || "",
    "billing_address.phone": cart?.billing_address?.phone || "",
  })

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const singleCountryLabel =
    regionCountries[0]?.display_name ||
    regionCountries[0]?.name ||
    defaultCountryCode.toUpperCase()

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Input
        label="First name"
        name="billing_address.first_name"
        autoComplete="given-name"
        value={formData["billing_address.first_name"]}
        onChange={handleChange}
        required
        data-testid="billing-first-name-input"
      />
      <Input
        label="Last name"
        name="billing_address.last_name"
        autoComplete="family-name"
        value={formData["billing_address.last_name"]}
        onChange={handleChange}
        required
        data-testid="billing-last-name-input"
      />
      <div className="sm:col-span-2">
        <Input
          label="Street address"
          name="billing_address.address_1"
          autoComplete="address-line1"
          value={formData["billing_address.address_1"]}
          onChange={handleChange}
          required
          data-testid="billing-address-input"
        />
      </div>
      <div className="sm:col-span-2">
        <Input
          label="Apartment, suite, landmark (optional)"
          name="billing_address.address_2"
          autoComplete="address-line2"
          value={formData["billing_address.address_2"]}
          onChange={handleChange}
          data-testid="billing-address-2-input"
        />
      </div>
      <Input
        label="Postal code"
        name="billing_address.postal_code"
        autoComplete="postal-code"
        inputMode="numeric"
        value={formData["billing_address.postal_code"]}
        onChange={handleChange}
        required
        data-testid="billing-postal-input"
      />
      <Input
        label="City"
        name="billing_address.city"
        autoComplete="address-level2"
        value={formData["billing_address.city"]}
        onChange={handleChange}
        data-testid="billing-city-input"
      />
      <Input
        label="State / Province"
        name="billing_address.province"
        autoComplete="address-level1"
        value={formData["billing_address.province"]}
        onChange={handleChange}
        data-testid="billing-province-input"
      />
      {isSingleCountry ? (
        <div className="flex flex-col gap-1.5 w-full">
          <span className="text-sm font-medium text-ink-secondary">
            Country
          </span>
          <input
            type="hidden"
            name="billing_address.country_code"
            value={defaultCountryCode}
            data-testid="billing-country-hidden"
          />
          <div className="flex min-h-[48px] h-12 items-center rounded-md border border-line bg-surface px-3.5 text-sm text-ink">
            {singleCountryLabel}
          </div>
        </div>
      ) : (
        <CountrySelect
          label="Country"
          name="billing_address.country_code"
          autoComplete="country"
          region={cart?.region}
          value={formData["billing_address.country_code"]}
          onChange={handleChange}
          required
          data-testid="billing-country-select"
        />
      )}
      <Input
        label="Company (optional)"
        name="billing_address.company"
        value={formData["billing_address.company"]}
        onChange={handleChange}
        autoComplete="organization"
        data-testid="billing-company-input"
      />
      <Input
        label="Phone"
        name="billing_address.phone"
        type="tel"
        autoComplete="tel"
        value={formData["billing_address.phone"]}
        onChange={handleChange}
        data-testid="billing-phone-input"
      />
    </div>
  )
}

export default BillingAddress
