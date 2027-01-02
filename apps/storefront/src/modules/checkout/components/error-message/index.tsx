const ErrorMessage = ({
  error,
  "data-testid": dataTestid,
}: {
  error?: string | null
  "data-testid"?: string
}) => {
  if (!error) {
    return null
  }

  return (
    <div
      role="alert"
      className="mt-2 rounded-md border border-status-error-border bg-status-error-bg px-3.5 py-2.5 text-sm text-status-error-fg"
      data-testid={dataTestid}
    >
      <span>{error}</span>
    </div>
  )
}

export default ErrorMessage
