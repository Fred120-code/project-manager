import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BellRingIcon,
  BuildingIcon,
  CalendarDaysIcon,
  CheckIcon,
  FolderKanbanIcon,
  ListTodoIcon,
  MessageSquareTextIcon,
  SparklesIcon,
} from "lucide-react";
import BrandLogo from "../components/BrandLogo";
import ThemeToggle from "../components/ThemeToggle";
import ProductDemo from "../components/ProductDemo";
import { APP_NAME, APP_TAGLINE } from "../configs/brand";

const highlights = [
  "Gratuit pour démarrer",
  "Un workspace par équipe",
  "Rappels automatiques par e-mail",
];

const features = [
  {
    icon: BuildingIcon,
    title: "Workspaces et rôles",
    text: "Un espace par équipe ou par client. Invitez vos collègues comme admins ou membres, chacun voit ce qui le concerne.",
  },
  {
    icon: FolderKanbanIcon,
    title: "Projets suivis de près",
    text: "Statut, priorité, dates de début et de fin, progression et responsable : l'état de chaque projet en un coup d'œil.",
  },
  {
    icon: ListTodoIcon,
    title: "Tâches claires",
    text: "Tâche, bug, fonctionnalité ou amélioration, avec priorité, échéance et une personne assignée. Changez le statut en un clic.",
  },
  {
    icon: MessageSquareTextIcon,
    title: "Commentaires",
    text: "Discutez directement sur la tâche. Le contexte reste au même endroit que le travail.",
  },
  {
    icon: CalendarDaysIcon,
    title: "Calendrier et analytics",
    text: "Visualisez les échéances dans le calendrier et suivez l'avancement de chaque projet avec des graphiques.",
  },
  {
    icon: BellRingIcon,
    title: "Rappels automatiques",
    text: "La personne assignée reçoit un e-mail à l'attribution, puis un rappel le jour de l'échéance si la tâche n'est pas terminée.",
  },
];

const steps = [
  {
    title: "Créez votre workspace",
    text: "Donnez-lui un nom : c'est l'espace de votre équipe.",
  },
  {
    title: "Lancez un projet",
    text: "Fixez les dates, la priorité et ajoutez les membres concernés.",
  },
  {
    title: "Assignez et suivez",
    text: "Créez les tâches, assignez-les et regardez le projet avancer.",
  },
];

// Animated replica of the app, on a colour glow
const ProductPreview = () => (
  <div className="relative mx-auto mt-16 max-w-5xl px-4">
    <div className="pointer-events-none absolute -inset-x-10 -top-10 bottom-0 -z-10 blur-3xl opacity-60 dark:opacity-50">
      <div className="absolute left-[8%] top-1/4 size-72 rounded-full bg-blue-500/40" />
      <div className="absolute left-1/3 top-0 size-80 rounded-full bg-fuchsia-500/30" />
      <div className="absolute right-[8%] top-1/4 size-72 rounded-full bg-amber-400/30" />
    </div>
    <ProductDemo />
  </div>
);

const Landing = () => {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      {/* Navigation */}
      <header className="sticky top-0 z-20 px-4 pt-4">
        <nav className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/75 dark:bg-zinc-950/75 px-4 py-2.5 backdrop-blur-md">
          <Link to="/" aria-label={APP_NAME}>
            <BrandLogo />
          </Link>
          <div className="hidden md:flex items-center gap-7 text-sm text-zinc-600 dark:text-zinc-400">
            <a
              href="#fonctionnalites"
              className="hover:text-zinc-900 dark:hover:text-white transition"
            >
              Fonctionnalités
            </a>
            <a
              href="#comment-ca-marche"
              className="hover:text-zinc-900 dark:hover:text-white transition"
            >
              Comment ça marche
            </a>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              to="/sign-in"
              className="hidden sm:inline px-3 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition"
            >
              Se connecter
            </Link>
            <Link
              to="/sign-up"
              className="rounded-full bg-zinc-900 dark:bg-white px-4 py-2 text-sm font-medium text-white dark:text-zinc-900 hover:opacity-90 transition"
            >
              Commencer
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative px-4 pt-20 sm:pt-28 text-center">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-3 py-1 text-xs text-zinc-600 dark:text-zinc-400">
          <SparklesIcon className="size-3.5 text-blue-500" />
          La gestion de projet pensée pour les équipes
        </div>

        <h1 className="mx-auto mt-6 max-w-4xl text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.05]">
          Vos projets, de l'idée{" "}
          <span className="bg-gradient-to-r from-blue-500 via-indigo-500 to-fuchsia-500 bg-clip-text text-transparent whitespace-nowrap">
            à la livraison
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
          {APP_NAME} réunit vos projets, vos tâches et votre équipe dans un seul
          espace. Planifiez, assignez et suivez l'avancement sans jongler entre
          les outils.
        </p>

        <ul className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {highlights.map((item) => (
            <li key={item} className="flex items-center gap-1.5">
              <CheckIcon className="size-4 text-blue-500" />
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            to="/sign-up"
            className="group inline-flex items-center gap-2 rounded-full bg-blue-500 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-blue-500/30 hover:bg-blue-600 transition"
          >
            Commencer gratuitement
            <ArrowRightIcon className="size-4 transition group-hover:translate-x-0.5" />
          </Link>
          <Link
            to="/sign-in"
            className="rounded-full border border-zinc-300 dark:border-zinc-700 px-6 py-3 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-900 transition"
          >
            J'ai déjà un compte
          </Link>
        </div>

        <ProductPreview />
      </section>

      {/* Features */}
      <section
        id="fonctionnalites"
        className="scroll-mt-24 px-4 py-24 sm:py-32"
      >
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-medium text-blue-500">Fonctionnalités</p>
          <h2 className="mt-2 max-w-2xl text-3xl sm:text-5xl font-semibold tracking-tight">
            Tout ce qu'il faut pour avancer, rien de superflu
          </h2>
          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-200 dark:bg-zinc-800 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title} className="bg-white dark:bg-zinc-950 p-7">
                <span className="grid size-10 place-items-center rounded-lg bg-blue-500/10 text-blue-500">
                  <feature.icon className="size-5" />
                </span>
                <h3 className="mt-5 font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {feature.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="comment-ca-marche"
        className="scroll-mt-24 px-4 pb-24 sm:pb-32"
      >
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-medium text-blue-500">Comment ça marche</p>
          <h2 className="mt-2 text-3xl sm:text-5xl font-semibold tracking-tight">
            Prêt en trois étapes
          </h2>
          <ol className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-7"
              >
                <span className="text-5xl font-semibold text-zinc-200 dark:text-zinc-800">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Final call to action */}
      <section className="px-4 pb-24">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-zinc-900 dark:bg-zinc-900 px-6 py-16 text-center text-white">
          <div className="pointer-events-none absolute inset-0 opacity-70">
            <div className="absolute -left-20 -top-24 size-96 rounded-full bg-blue-600/40 blur-3xl" />
            <div className="absolute -right-20 -bottom-24 size-96 rounded-full bg-fuchsia-600/30 blur-3xl" />
          </div>
          <div className="relative">
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight">
              Lancez votre premier projet aujourd'hui
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-zinc-300">
              Créez votre compte, nommez votre workspace et invitez votre équipe
              : vous êtes prêts.
            </p>
            <Link
              to="/sign-up"
              className="group mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-zinc-900 hover:bg-zinc-100 transition"
            >
              Créer mon compte
              <ArrowRightIcon className="size-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-200 dark:border-zinc-800 px-4 py-8">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 text-sm text-zinc-500">
          <div className="flex flex-col items-center sm:items-start gap-1.5">
            <BrandLogo />
            <p>{APP_TAGLINE}</p>
          </div>
          <p>
            © {new Date().getFullYear()} {APP_NAME}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
