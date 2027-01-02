/// <reference types="jest" />
import { toOptionValues } from "../../search/helpers/option-values"
import { toProductPricing } from "../../search/helpers/pricing"

describe("search helpers", () => {
  it("flattens and deduplicates product option values", () => {
    const result = toOptionValues([
      { title: "Size", values: [{ value: "30ml" }, { value: "50ml" }, { value: "30ml" }] },
      { title: "Skin Type", values: [{ value: "Dry" }, { value: "" }, null] },
      { title: " ", values: [{ value: "Ignored" }] },
    ])

    expect(result).toEqual(["Size:30ml", "Size:50ml", "Skin Type:Dry"])
  })

  it("computes min/max/original/on_sale pricing per currency including INR", () => {
    const result = toProductPricing({
      inr: [
        { calculated_price: { calculated_amount: 499, original_amount: 599 } },
        { calculated_price: { calculated_amount: 799, original_amount: 799 } },
      ],
      eur: [
        { calculated_price: { calculated_amount: 12, original_amount: 15 } },
        { calculated_price: { calculated_amount: 20, original_amount: 20 } },
      ],
      usd: [
        { calculated_price: { calculated_amount: 18, original_amount: 18 } },
      ],
    })

    expect(result).toEqual({
      min_price_inr: 499,
      max_price_inr: 799,
      original_price_inr: 599,
      on_sale_inr: true,
      min_price_eur: 12,
      max_price_eur: 20,
      original_price_eur: 15,
      on_sale_eur: true,
      min_price_usd: 18,
      max_price_usd: 18,
      original_price_usd: 18,
      on_sale_usd: false,
    })
  })
})
