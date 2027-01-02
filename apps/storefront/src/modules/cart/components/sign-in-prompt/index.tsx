import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonClassName } from "@modules/common/components/ui"

const SignInPrompt = () => {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-base font-semibold text-ink">
          Already have an account?
        </h2>
        <p className="text-sm text-ink-secondary">
          Sign in to access saved addresses and order history.
        </p>
      </div>
      <LocalizedClientLink
        href="/account"
        data-testid="sign-in-button"
        className={buttonClassName({
          variant: "secondary",
          size: "medium",
          className: "shrink-0 self-start sm:self-center",
        })}
      >
        Sign in
      </LocalizedClientLink>
    </div>
  )
}

export default SignInPrompt
