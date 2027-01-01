import { BRAND_ANNOUNCEMENT_ITEMS } from "@lib/util/brand"

/**
 * Slim top announcement bar sourced from centralized brand configuration.
 * Responsive on narrow viewports with clipped overflow to prevent horizontal scroll.
 */
const AnnouncementBar = () => {
  return (
    <div
      role="region"
      aria-label="Store announcements"
      className="w-full h-8 overflow-hidden bg-footer text-white"
      data-testid="announcement-bar"
    >
      <div className="content-container flex h-full items-center justify-center">
        <ul className="flex items-center justify-center gap-x-4 text-[12px] font-medium uppercase tracking-[0.08em] leading-none whitespace-nowrap">
          {BRAND_ANNOUNCEMENT_ITEMS.map((item, index) => (
            <li
              key={item}
              className={
                index === 0
                  ? "inline-flex items-center gap-x-4"
                  : index === 1
                  ? "inline-flex items-center gap-x-4"
                  : "hidden sm:inline-flex items-center gap-x-4"
              }
            >
              {index > 0 && (
                <span aria-hidden="true" className="text-on-dark-muted">
                  ·
                </span>
              )}
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default AnnouncementBar
