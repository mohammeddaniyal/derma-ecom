"use client"

import { Disclosure } from "@headlessui/react"
import { useEffect } from "react"
import { useFormStatus } from "react-dom"

import useToggleState from "@lib/hooks/use-toggle-state"
import { Button, clx } from "@modules/common/components/ui"

type AccountInfoProps = {
  label: string
  currentInfo: string | React.ReactNode
  isSuccess?: boolean
  isError?: boolean
  errorMessage?: string
  clearState: () => void
  children?: React.ReactNode
  "data-testid"?: string
}

const AccountInfo = ({
  label,
  currentInfo,
  isSuccess,
  isError,
  clearState,
  errorMessage = "An error occurred, please try again.",
  children,
  "data-testid": dataTestid,
}: AccountInfoProps) => {
  const { state, close, toggle } = useToggleState()
  const { pending } = useFormStatus()

  const handleToggle = () => {
    clearState()
    setTimeout(() => toggle(), 50)
  }

  useEffect(() => {
    if (isSuccess) {
      close()
    }
  }, [isSuccess, close])

  return (
    <div className="text-sm" data-testid={dataTestid}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
            {label}
          </span>
          <div className="text-ink">
            {typeof currentInfo === "string" ? (
              <span className="font-medium break-words" data-testid="current-info">
                {currentInfo}
              </span>
            ) : (
              currentInfo
            )}
          </div>
        </div>
        <Button
          variant="secondary"
          size="medium"
          className="shrink-0 min-w-[88px]"
          onClick={handleToggle}
          type={state ? "reset" : "button"}
          data-testid="edit-button"
          data-active={state}
        >
          {state ? "Cancel" : "Edit"}
        </Button>
      </div>

      <Disclosure>
        <Disclosure.Panel
          static
          className={clx(
            "overflow-hidden transition-[max-height,opacity] duration-200 ease-in-out motion-reduce:transition-none",
            isSuccess ? "max-h-[200px] opacity-100 mt-4" : "max-h-0 opacity-0"
          )}
          data-testid="success-message"
        >
          <div
            role="status"
            className="rounded-md border border-status-success-border bg-status-success-bg px-3.5 py-2.5 text-sm text-status-success-fg"
          >
            {label} updated successfully.
          </div>
        </Disclosure.Panel>
      </Disclosure>

      <Disclosure>
        <Disclosure.Panel
          static
          className={clx(
            "overflow-hidden transition-[max-height,opacity] duration-200 ease-in-out motion-reduce:transition-none",
            isError ? "max-h-[200px] opacity-100 mt-4" : "max-h-0 opacity-0"
          )}
          data-testid="error-message"
        >
          <div
            role="alert"
            className="rounded-md border border-status-error-border bg-status-error-bg px-3.5 py-2.5 text-sm text-status-error-fg"
          >
            {errorMessage}
          </div>
        </Disclosure.Panel>
      </Disclosure>

      <Disclosure>
        <Disclosure.Panel
          static
          className={clx(
            "transition-[max-height,opacity] duration-200 ease-in-out motion-reduce:transition-none",
            state
              ? "max-h-[1200px] opacity-100 overflow-visible"
              : "max-h-0 opacity-0 overflow-hidden"
          )}
        >
          <div className="flex flex-col gap-4 pt-5">
            <div>{children}</div>
            <div className="flex items-center justify-end">
              <Button
                variant="accent"
                size="medium"
                isLoading={pending}
                className="w-full sm:w-auto sm:min-w-[140px]"
                type="submit"
                data-testid="save-button"
              >
                Save changes
              </Button>
            </div>
          </div>
        </Disclosure.Panel>
      </Disclosure>
    </div>
  )
}

export default AccountInfo
