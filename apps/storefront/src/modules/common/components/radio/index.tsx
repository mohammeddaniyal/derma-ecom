const Radio = ({
  checked,
  "data-testid": dataTestId,
}: {
  checked: boolean
  "data-testid"?: string
}) => {
  return (
    <span
      aria-hidden="true"
      data-state={checked ? "checked" : "unchecked"}
      className="group relative inline-flex h-5 w-5 items-center justify-center"
      data-testid={dataTestId || "radio-button"}
    >
      <span className="flex h-[16px] w-[16px] items-center justify-center rounded-full border border-line-strong bg-canvas transition-colors group-data-[state=checked]:border-accent group-data-[state=checked]:bg-accent">
        {checked && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
      </span>
    </span>
  )
}

export default Radio
