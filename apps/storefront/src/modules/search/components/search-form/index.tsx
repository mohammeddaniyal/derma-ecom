import { buttonClassName, clx } from "@modules/common/components/ui"

type SearchFormProps = {
  countryCode: string
  defaultValue?: string
  className?: string
}

/** Plain GET form so search works without JavaScript and for browser agents. */
const SearchForm = ({
  countryCode,
  defaultValue,
  className,
}: SearchFormProps) => (
  <form
    role="search"
    method="get"
    action={`/${countryCode}/search`}
    className={clx("flex items-center gap-2", className)}
    {...{
      toolname: "search_products",
      tooldescription: "Search the store's products by keyword",
    }}
  >
    <label htmlFor="search-q" className="sr-only">
      Search products
    </label>
    <input
      id="search-q"
      type="search"
      name="q"
      defaultValue={defaultValue}
      placeholder="Search products"
      className="h-12 flex-1 rounded-md border border-line-strong/70 bg-canvas px-4 text-base text-ink outline-none placeholder:text-ink-muted focus:border-accent focus:ring-2 focus:ring-accent/20 sm:text-sm"
    />
    <button
      type="submit"
      className={buttonClassName({ variant: "accent", size: "large" })}
    >
      Search
    </button>
  </form>
)

export default SearchForm
