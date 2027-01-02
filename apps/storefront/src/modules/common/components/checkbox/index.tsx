import { Checkbox, Label } from "@modules/common/components/ui"
import React, { useId } from "react"

type CheckboxProps = {
  checked?: boolean
  onChange?: () => void
  label: string
  name?: string
  id?: string
  "data-testid"?: string
}

const CheckboxWithLabel: React.FC<CheckboxProps> = ({
  checked = true,
  onChange,
  label,
  name,
  id,
  "data-testid": dataTestId,
}) => {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div className="flex min-h-[44px] items-center gap-x-2.5">
      <Checkbox
        id={inputId}
        checked={checked}
        onChange={onChange}
        name={name}
        data-testid={dataTestId}
      />
      <Label
        htmlFor={inputId}
        className="!transform-none text-sm font-normal text-ink-secondary cursor-pointer select-none"
      >
        {label}
      </Label>
    </div>
  )
}

export default CheckboxWithLabel
