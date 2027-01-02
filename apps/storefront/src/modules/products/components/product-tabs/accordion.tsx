import { Text, clx } from "@modules/common/components/ui"
import * as AccordionPrimitive from "@radix-ui/react-accordion"
import React from "react"

type AccordionItemProps = AccordionPrimitive.AccordionItemProps & {
  title: string
  subtitle?: string
  description?: string
  required?: boolean
  tooltip?: string
  forceMountContent?: true
  headingSize?: "small" | "medium" | "large"
  headingLevel?: "h2" | "h3"
  customTrigger?: React.ReactNode
  complete?: boolean
  active?: boolean
  triggerable?: boolean
  children: React.ReactNode
}

type AccordionProps =
  | (AccordionPrimitive.AccordionSingleProps &
      React.RefAttributes<HTMLDivElement>)
  | (AccordionPrimitive.AccordionMultipleProps &
      React.RefAttributes<HTMLDivElement>)

const Accordion: React.FC<AccordionProps> & {
  Item: React.FC<AccordionItemProps>
} = ({ children, ...props }) => {
  return (
    <AccordionPrimitive.Root {...props}>{children}</AccordionPrimitive.Root>
  )
}

const Item: React.FC<AccordionItemProps> = ({
  title,
  subtitle,
  description,
  children,
  className,
  headingSize: _headingSize = "large",
  headingLevel = "h2",
  customTrigger = undefined,
  forceMountContent = undefined,
  triggerable: _triggerable,
  ...props
}) => {
  const HeadingTag = headingLevel

  return (
    <AccordionPrimitive.Item
      {...props}
      className={clx(
        "border-line group border-t last:mb-0 last:border-b",
        className
      )}
    >
      <AccordionPrimitive.Header asChild>
        <HeadingTag className="m-0 flex w-full">
          <AccordionPrimitive.Trigger className="flex w-full min-h-[52px] items-center justify-between gap-4 px-1 py-3 text-left transition-colors motion-reduce:transition-none hover:bg-surface/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent">
            <span className="flex flex-col items-start gap-0.5 min-w-0">
              <Text
                as="span"
                className="font-display text-sm font-semibold text-ink leading-5"
              >
                {title}
              </Text>
              {subtitle && (
                <Text as="span" className="text-xs font-normal text-ink-muted">
                  {subtitle}
                </Text>
              )}
            </span>
            <span className="shrink-0" aria-hidden="true">
              {customTrigger || <MorphingTrigger />}
            </span>
          </AccordionPrimitive.Trigger>
        </HeadingTag>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Content
        forceMount={forceMountContent}
        className={clx(
          "radix-state-closed:animate-accordion-close radix-state-open:animate-accordion-open radix-state-closed:pointer-events-none motion-reduce:animate-none px-1"
        )}
      >
        <div className="text-sm text-ink-secondary pb-4">
          {description && <Text>{description}</Text>}
          <div className="w-full">{children}</div>
        </div>
      </AccordionPrimitive.Content>
    </AccordionPrimitive.Item>
  )
}

Accordion.Item = Item

const MorphingTrigger = () => {
  return (
    <span className="relative inline-flex h-6 w-6 items-center justify-center rounded-md text-ink-secondary">
      <span className="block h-4 w-4 relative">
        <span className="absolute inset-y-[18%] left-1/2 -translate-x-1/2 w-[1.5px] rounded-full bg-current transition-transform duration-200 motion-reduce:transition-none group-radix-state-open:rotate-90 group-radix-state-open:opacity-0" />
        <span className="absolute inset-x-[18%] top-1/2 -translate-y-1/2 h-[1.5px] rounded-full bg-current" />
      </span>
    </span>
  )
}

export default Accordion
