"use client"

import { useActionState } from "react"

import { signup } from "@lib/data/customer"
import { BRAND_NAME } from "@lib/util/brand"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Register = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(signup, null)

  return (
    <div
      className="flex w-full flex-col items-stretch"
      data-testid="register-page"
    >
      <div className="mb-6 flex flex-col gap-1.5 text-center">
        <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
          Create an account
        </h1>
        <p className="text-sm text-ink-secondary">
          Join {BRAND_NAME} to manage orders and saved addresses.
        </p>
      </div>

      {message?.state === "verification_required" && (
        <div
          role="status"
          className="mb-5 rounded-lg border border-status-info-border bg-status-info-bg p-4 text-sm text-status-info-fg"
          data-testid="register-verification-message"
        >
          We sent a verification link to <strong>{message.email}</strong>.
          Please check your inbox to verify your email, then sign in.
        </div>
      )}

      <form className="flex w-full flex-col gap-4" action={formAction}>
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
        </div>
        <Input
          label="Email"
          name="email"
          required
          type="email"
          autoComplete="email"
          data-testid="email-input"
        />
        <Input
          label="Phone (optional)"
          name="phone"
          type="tel"
          autoComplete="tel"
          data-testid="phone-input"
        />
        <Input
          label="Password"
          name="password"
          required
          type="password"
          autoComplete="new-password"
          data-testid="password-input"
        />

        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
          data-testid="register-error"
        />

        <p className="text-center text-xs leading-5 text-ink-secondary">
          By creating an account, you agree to {BRAND_NAME}&apos;s{" "}
          <LocalizedClientLink
            href="/privacy"
            className="font-medium text-accent hover:text-accent-hover underline underline-offset-4"
          >
            Privacy Policy
          </LocalizedClientLink>{" "}
          and{" "}
          <LocalizedClientLink
            href="/terms"
            className="font-medium text-accent hover:text-accent-hover underline underline-offset-4"
          >
            Terms of Service
          </LocalizedClientLink>
          .
        </p>

        <SubmitButton
          variant="accent"
          size="large"
          className="mt-1 w-full"
          data-testid="register-button"
        >
          Create account
        </SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-ink-secondary">
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => setCurrentView(LOGIN_VIEW.SIGN_IN)}
          className="inline-flex min-h-[44px] items-center font-medium text-accent hover:text-accent-hover underline underline-offset-4"
        >
          Sign in
        </button>
      </p>
    </div>
  )
}

export default Register
