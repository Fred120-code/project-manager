import { APP_NAME } from "../configs/brand";

// "Jalon" mark: an open C (progress ring) with an amber dot for the next
// milestone. Same drawing as client/public/favicon.svg.
export const BrandMark = ({ className = "size-8" }) => (
  <svg viewBox="0 0 80 80" className={`shrink-0 ${className}`} aria-hidden="true">
    <rect width="80" height="80" rx="18" fill="#4f5ff0" />
    <path
      d="M56.3 23.7 A22 22 0 1 0 56.3 56.3"
      fill="none"
      stroke="#ffffff"
      strokeWidth="8"
      strokeLinecap="round"
    />
    <circle cx="62" cy="40" r="5" fill="#fbbf24" />
  </svg>
);

const BrandLogo = ({ showName = true, className = "" }) => (
  <span className={`inline-flex items-center gap-2.5 ${className}`}>
    <BrandMark />
    {showName && (
      <span className="whitespace-nowrap text-lg font-semibold tracking-tight text-zinc-900 dark:text-white">
        {APP_NAME}
      </span>
    )}
  </span>
);

export default BrandLogo;
