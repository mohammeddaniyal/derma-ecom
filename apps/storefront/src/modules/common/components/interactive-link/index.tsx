import { ArrowUpRightMini } from "@medusajs/icons"
import LocalizedClientLink from "../localized-client-link"

type InteractiveLinkProps = {
  href: string
  children?: React.ReactNode
  onClick?: () => void
}

const InteractiveLink = ({
  href,
  children,
  onClick,
  ...props
}: InteractiveLinkProps) => {
  return (
    <LocalizedClientLink
      className="group inline-flex min-h-[44px] items-center gap-x-1 text-sm font-medium text-accent transition-colors hover:text-accent-hover underline-offset-4 hover:underline"
      href={href}
      onClick={onClick}
      {...props}
    >
      <span>{children}</span>
      <ArrowUpRightMini
        aria-hidden="true"
        className="transition-transform duration-150 ease-in-out motion-reduce:transition-none group-hover:rotate-45"
      />
    </LocalizedClientLink>
  )
}

export default InteractiveLink
