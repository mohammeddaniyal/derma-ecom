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
