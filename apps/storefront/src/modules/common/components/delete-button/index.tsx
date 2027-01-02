import { deleteLineItem } from "@lib/data/cart"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { Spinner, Trash } from "@medusajs/icons"
import { clx } from "@modules/common/components/ui"
import { useState } from "react"

const DeleteButton = ({
  id,
  children,
  className,
  "aria-label": ariaLabel = "Remove item",
  "data-testid": dataTestId,
}: {
  id: string
  children?: React.ReactNode
  className?: string
  "aria-label"?: string
  "data-testid"?: string
}) => {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async (lineId: string) => {
    setIsDeleting(true)
    await deleteLineItem(lineId)
      .then(notifyCartUpdated)
      .catch(() => {
        setIsDeleting(false)
      })
  }

  return (
    <button
      type="button"
      onClick={() => void handleDelete(id)}
      disabled={isDeleting}
      aria-label={children ? undefined : ariaLabel}
      data-testid={dataTestId}
      className={clx(
        "inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-x-1 rounded-md text-sm text-ink-muted transition-colors hover:bg-surface hover:text-status-error-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
        className
      )}
    >
      {isDeleting ? (
        <Spinner className="animate-spin" aria-hidden="true" />
      ) : (
        <Trash aria-hidden="true" />
      )}
      {children && <span>{children}</span>}
    </button>
  )
}

export default DeleteButton
