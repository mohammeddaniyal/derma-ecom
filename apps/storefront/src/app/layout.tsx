import { BRAND_NAME, BRAND_TAGLINE } from "@lib/util/brand"
import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import { Inter, Plus_Jakarta_Sans } from "next/font/google"
import "styles/globals.css"

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
})

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
})

const defaultDescription =
  BRAND_TAGLINE ||
  "Everyday skincare essentials priced in INR for delivery across India."

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  title: {
    default: BRAND_NAME,
    template: `%s | ${BRAND_NAME}`,
  },
  description: defaultDescription,
  openGraph: {
    type: "website",
    siteName: BRAND_NAME,
    title: BRAND_NAME,
    description: defaultDescription,
  },
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-mode="light"
      className={`${plusJakartaSans.variable} ${inter.variable}`}
    >
      <head>
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      <body className="min-h-screen bg-canvas text-ink font-sans">
        {props.children}
      </body>
    </html>
  )
}
