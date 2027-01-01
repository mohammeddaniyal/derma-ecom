"use client"

import { useId, useState, type FormEvent } from "react"

import { BRAND_NEWSLETTER_NOTICE } from "@lib/util/brand"

/**
 * Visual-only footer newsletter preview shell (D-06 email provider deferred).
 * Never submits over the network or pretends to store an email address.
 */
const NewsletterForm = () => {
  const inputId = useId()
  const statusId = useId()
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-semibold uppercase tracking-[0.06em] text-on-dark-muted">
        Updates
      </p>
      <p className="text-sm leading-6 text-on-dark-muted">
        Quiet updates on new everyday essentials. Launch preview only.
      </p>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 sm:flex-row"
        aria-describedby={submitted ? statusId : undefined}
        data-testid="footer-newsletter-form"
      >
        <label htmlFor={inputId} className="sr-only">
          Email address
        </label>
        <input
          id={inputId}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            if (submitted) {
              setSubmitted(false)
            }
          }}
          className="h-11 min-w-0 flex-1 rounded-md border border-white/25 bg-white/5 px-3 text-sm text-white placeholder:text-on-dark-muted/80 focus:border-accent-tint focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-tint"
        />
        <button
          type="submit"
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-md border border-accent-tint/70 bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-tint"
        >
          Notify me
        </button>
      </form>
      <p
        id={statusId}
        role="status"
        aria-live="polite"
        className="min-h-[18px] text-xs text-accent-tint"
        data-testid="footer-newsletter-status"
      >
        {submitted ? BRAND_NEWSLETTER_NOTICE : ""}
      </p>
    </div>
  )
}

export default NewsletterForm
