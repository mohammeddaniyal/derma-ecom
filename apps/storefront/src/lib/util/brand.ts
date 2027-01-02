/**
 * Client-safe provisional brand configuration (D-11 / D-04 demo layer).
 * Keep this module free of `server-only` imports so both Server and Client
 * Components share a single swap point once final brand assets are approved.
 */
export const BRAND_NAME = "Ruh"
export const BRAND_NAME_ARABIC = "روح"
export const BRAND_TAGLINE = "Essential care, every day."
export const BRAND_QUOTE =
  "Calm skin begins with what you leave out. Pure essentials, quietly formulated for everyday balance."
export const BRAND_COUNTRY_LABEL = "India · INR"
/** Provisional demo placeholder — replace before production launch (D-06 / D-11). */
export const BRAND_SUPPORT_EMAIL = "care@ruhdemo.in"

export const BRAND_ANNOUNCEMENT_ITEMS = [
  BRAND_COUNTRY_LABEL,
  "Essential Everyday Skincare",
  "Fragrance-Free Formulations",
] as const

export const BRAND_MARQUEE_ITEMS = [
  "NIACINAMIDE",
  "CERAMIDES",
  "SALICYLIC ACID",
  "MINIMAL FORMULAS",
  "BUILT FOR DAILY USE",
] as const

/** Provisional concern discovery links matched to seeded `concern:*` tags (D-04 demo layer). */
export const BRAND_CONCERNS = [
  {
    label: "Barrier Care",
    tagValue: "concern:barrier-care",
    description: "Gentle everyday cleansing and comfort-focused essentials.",
  },
  {
    label: "Oil Control",
    tagValue: "concern:oil-control",
    description: "Lightweight balancing steps suited for daily layering.",
  },
  {
    label: "Blemishes",
    tagValue: "concern:blemishes",
    description: "Targeted care designed for focused evening routines.",
  },
  {
    label: "Dryness",
    tagValue: "concern:dryness",
    description: "Simple hydrating layers for skin and lip comfort.",
  },
  {
    label: "Sun Protection",
    tagValue: "concern:sun-protection",
    description: "Fluid daily UV protection built to finish morning care.",
  },
] as const

/** Provisional 4-step routine structure linked to seeded categories (D-04 demo layer). */
export const BRAND_ROUTINE_STEPS = [
  {
    step: "01",
    title: "Cleanse",
    description: "Start with a mild, low-foam wash to clear daily buildup.",
    href: "/categories/cleansers",
    categoryHandle: "cleansers",
    ctaLabel: "Shop Cleansers",
  },
  {
    step: "02",
    title: "Treat",
    description: "Layer one focused serum matched to your everyday concern.",
    href: "/categories/serums",
    categoryHandle: "serums",
    ctaLabel: "Shop Serums",
  },
  {
    step: "03",
    title: "Moisturize",
    description: "Seal in everyday comfort with a non-greasy barrier cream.",
    href: "/categories/moisturizers",
    categoryHandle: "moisturizers",
    ctaLabel: "Shop Moisturizers",
  },
  {
    step: "04",
    title: "Protect",
    description: "Finish morning routines with lightweight daily sun protection.",
    href: "/categories/sun-protection",
    categoryHandle: "sun-protection",
    ctaLabel: "Shop Sun Protection",
  },
] as const

/** Provisional active-ingredient discovery links matched to seeded demo listings (D-04). */
export const BRAND_KEY_ACTIVES = [
  {
    label: "Niacinamide",
    query: "Niacinamide",
    focus: "Everyday oil balance",
  },
  {
    label: "Salicylic Acid",
    query: "Salicylic",
    focus: "Blemish-prone routines",
  },
  {
    label: "Ceramides",
    query: "Ceramide",
    focus: "Barrier comfort",
  },
  {
    label: "SPF 50",
    query: "SPF 50",
    focus: "Daily UV protection",
  },
  {
    label: "Gentle Cleansers",
    query: "Cleanser",
    focus: "Low-foam daily wash",
  },
] as const

export type BrandFaqItem = {
  id: string
  question: string
  answer: string
}

/** Provisional homepage FAQs — keep copy neutral with no unapproved legal/SLA promises. */
export const BRAND_FAQS: readonly BrandFaqItem[] = [
  {
    id: "routine-guide",
    question: "How do I navigate products by routine or concern?",
    answer:
      "Browse by category for each step of a routine, or filter the catalogue by concern tags such as Barrier Care, Oil Control, Blemishes, Dryness, or Sun Protection.",
  },
  {
    id: "india-inr",
    question: "Which region and currency does this store support?",
    answer:
      "The store is configured for domestic India orders with pricing shown in INR. Final shipping coverage and payment gateway options will be confirmed before launch.",
  },
  {
    id: "formulations",
    question: "Are the formulations fragrance-free?",
    answer:
      "Demo catalogue entries reflect a fragrance-free, pared-back formulation direction. Final verified ingredient lists (INCI) and usage guidance will be published with the approved launch catalogue.",
  },
  {
    id: "policies",
    question: "Where can I find shipping, return, terms, and privacy details?",
    answer:
      "Draft policy templates are available under Shipping, Returns, Terms of service, and Privacy policy in the footer. Final legal terms and support procedures will be updated prior to launch.",
  },
] as const

export const BRAND_NEWSLETTER_NOTICE =
  "Newsletter signup will be available at launch."
