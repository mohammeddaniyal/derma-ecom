"use client"

import { useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { confirmEmailVerification } from "@lib/data/customer"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonClassName } from "@modules/common/components/ui"

type VerificationState = "verifying" | "success" | "error"

const VerifyAccount = () => {
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  const [state, setState] = useState<VerificationState>(() =>
    token ? "verifying" : "error"
  )
  const confirmed = useRef(false)

  useEffect(() => {
    if (confirmed.current || !token) {
      return
    }
    confirmed.current = true

    confirmEmailVerification(token).then(({ success }) =>
      setState(success ? "success" : "error")
    )
  }, [token])

  return (
    <div
      className="mx-auto flex w-full max-w-md flex-col items-center gap-4 rounded-xl border border-line bg-surface p-6 text-center sm:p-8"
      data-testid="verify-account-page"
    >
      <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
        Email verification
      </h1>

      {state === "verifying" && (
        <p className="text-sm leading-6 text-ink-secondary" role="status">
          Verifying your email...
        </p>
      )}

      {state === "success" && (
        <>
          <p className="text-sm leading-6 text-ink-secondary">
            Your email is verified. You can now sign in to your account.
          </p>
          <LocalizedClientLink
            href="/account"
            className={buttonClassName({ variant: "accent", size: "medium" })}
          >
            Go to sign in
          </LocalizedClientLink>
        </>
      )}

      {state === "error" && (
        <>
          <p className="text-sm leading-6 text-ink-secondary">
            This verification link is invalid or has expired. Sign in to request
            a new verification email.
          </p>
          <LocalizedClientLink
            href="/account"
            className={buttonClassName({
              variant: "secondary",
              size: "medium",
            })}
          >
            Go to sign in
          </LocalizedClientLink>
        </>
      )}
    </div>
  )
}

export default VerifyAccount
