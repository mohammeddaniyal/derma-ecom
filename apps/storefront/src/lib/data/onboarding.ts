"use server"
import { cookies as nextCookies } from "next/headers"
import { redirect } from "next/navigation"

const BACKEND_URL =
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"

export async function resetOnboardingState(orderId: string) {
  const cookies = await nextCookies()
  cookies.set("_medusa_onboarding", "false", { maxAge: -1 })
  redirect(`${BACKEND_URL}/app/orders/${orderId}`)
}
