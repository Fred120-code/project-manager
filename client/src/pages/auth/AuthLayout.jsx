import { Link } from "react-router-dom";
import { ArrowLeftIcon, CheckIcon } from "lucide-react";
import BrandLogo from "../../components/BrandLogo";
import ThemeToggle from "../../components/ThemeToggle";
import { APP_NAME } from "../../configs/brand";

const points = [
  "Workspaces pour chaque équipe",
  "Projets, tâches et commentaires au même endroit",
  "Rappels par e-mail avant chaque échéance",
];

// Split screen used by sign-in and sign-up: brand panel on the left,
// the Clerk form on the right
const AuthLayout = ({ title, subtitle, children }) => (
  <div className="min-h-screen grid lg:grid-cols-2 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
    {/* Brand panel */}
    <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-zinc-950 p-12 text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-1/4 size-[28rem] rounded-full bg-blue-600/35 blur-3xl" />
        <div className="absolute right-[-6rem] bottom-[-4rem] size-[26rem] rounded-full bg-fuchsia-600/25 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />
      </div>

      <Link to="/" className="relative w-fit [&_span]:text-white" aria-label={APP_NAME}>
        <BrandLogo />
      </Link>

      <div className="relative max-w-md">
        <h2 className="text-4xl font-semibold leading-tight tracking-tight">{title}</h2>
        <p className="mt-4 text-zinc-300">{subtitle}</p>
        <ul className="mt-8 space-y-3">
          {points.map((point) => (
            <li key={point} className="flex items-center gap-3 text-sm text-zinc-200">
              <span className="grid size-5 place-items-center rounded-full bg-blue-500/20 text-blue-400">
                <CheckIcon className="size-3.5" />
              </span>
              {point}
            </li>
          ))}
        </ul>
      </div>

      <p className="relative text-xs text-zinc-500">© {new Date().getFullYear()} {APP_NAME}</p>
    </aside>

    {/* Form */}
    <main className="flex flex-col px-6 py-6 sm:px-12">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition"
        >
          <ArrowLeftIcon className="size-4" />
          Accueil
        </Link>
        <ThemeToggle />
      </div>
      <div className="flex flex-1 items-center justify-center py-10">
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-6 flex lg:hidden" aria-label={APP_NAME}>
            <BrandLogo />
          </Link>
          {children}
        </div>
      </div>
    </main>
  </div>
);

export default AuthLayout;
