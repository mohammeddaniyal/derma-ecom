"use client"

import { useActionState } from "react"

import { login } from "@lib/data/customer"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Login = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(login, null)

  return (
    <div
      className="flex w-full flex-col items-stretch"
      data-testid="login-page"
    >
      <div className="mb-6 flex flex-col gap-1.5 text-center">
        <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
          Welcome back
        </h1>
        <p className="text-sm text-ink-secondary">
          Sign in to view orders and saved addresses.
        </p>
      </div>

      {message?.state === "verification_required" && (
        <div
          role="status"
          className="mb-5 rounded-lg border border-status-info-border bg-status-info-bg p-4 text-sm text-status-info-fg"
          data-testid="login-verification-message"
        >
          We sent a verification link to <strong>{message.email}</strong>.
          Please verify your email, then sign in.
        </div>
      )}

      <form className="flex w-full flex-col gap-4" action={formAction}>
        <Input
          label="Email"
          name="email"
          type="email"
          title="Enter a valid email address."
          autoComplete="email"
          required
          data-testid="email-input"
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          data-testid="password-input"
        />
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
          data-testid="login-error-message"
        />
        <SubmitButton
          variant="accent"
          size="large"
          className="mt-2 w-full"
          data-testid="sign-in-button"
        >
          Sign in
        </SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-ink-secondary">
        Don&apos;t have an account?{" "}
        <button
          type="button"
          onClick={() => setCurrentView(LOGIN_VIEW.REGISTER)}
          className="inline-flex min-h-[44px] items-center font-medium text-accent hover:text-accent-hover underline underline-offset-4"
          data-testid="register-button"
        >
          Create account
        </button>
      </p>
    </div>
  )
}

export default Login
