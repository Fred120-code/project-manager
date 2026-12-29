import { APP_NAME } from "../configs/brand";

// App mark: a small gradient tile with stacked bars, plus the name
const BrandLogo = ({ showName = true, className = "" }) => (
  <span className={`inline-flex items-center gap-2.5 ${className}`}>
    <span className="relative size-8 rounded-lg bg-gradient-to-br from-blue-500 via-indigo-500 to-fuchsia-500 shadow-lg shadow-blue-500/25 flex flex-col justify-center gap-[3px] px-[7px]">
      <span className="h-[3px] w-full rounded-full bg-white/95" />
      <span className="h-[3px] w-3/4 rounded-full bg-white/80" />
      <span className="h-[3px] w-1/2 rounded-full bg-white/65" />
    </span>
    {showName && (
      <span className="whitespace-nowrap text-lg font-semibold tracking-tight text-zinc-900 dark:text-white">
        {APP_NAME}
      </span>
    )}
  </span>
);

export default BrandLogo;
