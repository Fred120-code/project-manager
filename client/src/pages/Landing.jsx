import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BellRingIcon,
  BuildingIcon,
  CalendarDaysIcon,
  CheckIcon,
  CircleCheckIcon,
  CircleDotIcon,
  CircleIcon,
  FolderKanbanIcon,
  LayoutDashboardIcon,
  ListTodoIcon,
  MessageSquareTextIcon,
  SparklesIcon,
  UsersIcon,
} from "lucide-react";
import BrandLogo from "../components/BrandLogo";
import ThemeToggle from "../components/ThemeToggle";
import { APP_NAME } from "../configs/brand";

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

// Product preview drawn with plain elements, styled like the real dashboard
const previewTasks = [
  {
    title: "Maquette de la page d'accueil",
    type: "FEATURE",
    status: "DONE",
    who: "AS",
  },
  {
    title: "Corriger l'envoi des rappels",
    type: "BUG",
    status: "IN_PROGRESS",
    who: "JW",
  },
  {
    title: "Préparer la démo client",
    type: "TASK",
    status: "IN_PROGRESS",
    who: "OW",
  },
  {
    title: "Optimiser le chargement",
    type: "IMPROVEMENT",
    status: "TODO",
    who: "AS",
  },
];

const statusStyle = {
  DONE: {
    label: "Terminée",
    icon: CircleCheckIcon,
    className: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
  },
  IN_PROGRESS: {
    label: "En cours",
    icon: CircleDotIcon,
    className: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
  },
  TODO: {
    label: "À faire",
    icon: CircleIcon,
    className: "text-zinc-500 dark:text-zinc-400 bg-zinc-500/10",
  },
};

const typeStyle = {
  FEATURE: "text-blue-600 dark:text-blue-400 bg-blue-500/10",
  BUG: "text-red-600 dark:text-red-400 bg-red-500/10",
  TASK: "text-zinc-600 dark:text-zinc-300 bg-zinc-500/10",
  IMPROVEMENT: "text-violet-600 dark:text-violet-400 bg-violet-500/10",
};

const ProductPreview = () => (
  <div className="relative mx-auto mt-16 max-w-5xl px-4">
    {/* colour glow behind the window */}
    <div className="pointer-events-none absolute -inset-x-10 -top-10 bottom-0 -z-10 blur-3xl opacity-60 dark:opacity-50">
      <div className="absolute left-[8%] top-1/4 size-72 rounded-full bg-blue-500/40" />
      <div className="absolute left-1/3 top-0 size-80 rounded-full bg-fuchsia-500/30" />
      <div className="absolute right-[8%] top-1/4 size-72 rounded-full bg-amber-400/30" />
    </div>

    <div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xl shadow-zinc-900/10 dark:shadow-black/40">
      {/* window bar */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 px-4 py-3">
        <span className="size-3 rounded-full bg-red-400" />
        <span className="size-3 rounded-full bg-yellow-400" />
        <span className="size-3 rounded-full bg-green-400" />
        <span className="mx-auto rounded-md border border-zinc-200 dark:border-zinc-800 px-3 py-0.5 text-xs text-zinc-500">
          Dashboard
        </span>
      </div>

      <div className="flex text-left">
        {/* sidebar */}
        <div className="hidden sm:flex w-52 flex-col gap-1 border-r border-zinc-200 dark:border-zinc-800 p-3">
          <div className="mb-3 flex items-center gap-2 rounded-md p-2">
            <span className="size-6 rounded-md bg-gradient-to-br from-blue-500 to-fuchsia-500" />
            <span className="text-sm font-medium text-zinc-800 dark:text-zinc-100">
              Équipe Produit
            </span>
          </div>
          {[
            { icon: LayoutDashboardIcon, label: "Dashboard", active: true },
            { icon: FolderKanbanIcon, label: "Projects" },
            { icon: UsersIcon, label: "Team" },
          ].map((item) => (
            <div
              key={item.label}
              className={`flex items-center gap-2.5 rounded px-3 py-2 text-sm ${item.active ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white" : "text-zinc-500"}`}
            >
              <item.icon className="size-4" />
              {item.label}
            </div>
          ))}
          <p className="mt-4 px-3 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            Projets
          </p>
          {["Refonte du site", "App mobile", "Campagne Q1"].map((p, i) => (
            <div
              key={p}
              className="flex items-center gap-2 px-3 py-1.5 text-sm text-zinc-600 dark:text-zinc-400"
            >
              <span
                className={`size-2 rounded-full ${["bg-blue-500", "bg-emerald-500", "bg-amber-500"][i]}`}
              />
              {p}
            </div>
          ))}
        </div>

        {/* content */}
        <div className="flex-1 p-4 sm:p-6">
          <p className="text-lg font-semibold text-zinc-900 dark:text-white">
            Bonjour, Alex 👋
          </p>
          <p className="text-sm text-zinc-500">
            Voici l'avancement de vos projets aujourd'hui.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              ["Projets", "12", "text-blue-500"],
              ["Terminés", "5", "text-emerald-500"],
              ["Mes tâches", "8", "text-violet-500"],
              ["En retard", "1", "text-amber-500"],
            ].map(([label, value, color]) => (
              <div
                key={label}
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3"
              >
                <p className="text-xs text-zinc-500">{label}</p>
                <p className={`mt-1 text-2xl font-semibold ${color}`}>
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-lg border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-4 py-2.5">
              <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100">
                Refonte du site
              </p>
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div className="h-full w-2/3 rounded-full bg-blue-500" />
                </div>
                <span className="text-xs text-zinc-500">66 %</span>
              </div>
            </div>
            {previewTasks.map((task) => {
              const status = statusStyle[task.status];
              return (
                <div
                  key={task.title}
                  className="flex items-center gap-3 border-b last:border-0 border-zinc-100 dark:border-zinc-800/70 px-4 py-2.5"
                >
                  <status.icon
                    className={`size-4 shrink-0 ${status.className.split(" ").slice(0, 2).join(" ")}`}
                  />
                  <span className="flex-1 truncate text-sm text-zinc-700 dark:text-zinc-300">
                    {task.title}
                  </span>
                  <span
                    className={`hidden md:inline rounded px-1.5 py-0.5 text-[11px] font-medium ${typeStyle[task.type]}`}
                  >
                    {task.type}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${status.className}`}
                  >
                    {status.label}
                  </span>
                  <span className="grid size-6 place-items-center rounded-full bg-zinc-200 dark:bg-zinc-700 text-[10px] font-semibold text-zinc-700 dark:text-zinc-200">
                    {task.who}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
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
          <BrandLogo />
          <p>
            © {new Date().getFullYear()} {APP_NAME}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
