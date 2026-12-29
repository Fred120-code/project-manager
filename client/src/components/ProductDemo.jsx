import { useEffect, useRef, useState } from "react";
import {
  AlertTriangleIcon,
  BarChart3Icon,
  CalendarIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  ChevronRightIcon,
  ClockIcon,
  FolderOpenIcon,
  LayoutDashboardIcon,
  MailIcon,
  MessageCircleIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  SquareCheckBigIcon,
  SunIcon,
  UsersIcon,
  XIcon,
  ZapIcon,
} from "lucide-react";

/*
 * Animated replica of the app, played in a loop on the landing page.
 * Everything is derived from a single clock `t` (ms), so the scenes stay in
 * sync and the loop restarts cleanly:
 *   1. dashboard fills up             0 – 4.5 s
 *   2. a project is created         4.5 – 9.5 s
 *   3. its tasks change status      9.5 – 13.5 s
 *   4. a comment, then the e-mail  13.5 – 19.5 s
 * The demo is drawn at a fixed size and scaled to fit its container.
 */

const DESIGN_WIDTH = 1120;
const DESIGN_HEIGHT = 680;
const LOOP_MS = 19500;
const STATIC_FRAME_MS = 4000; // shown when the user prefers reduced motion

const NEW_PROJECT_NAME = "Site e-commerce";
const COMMENT_TEXT = "Déployé sur la préprod, je lance les tests.";

// Cursor path: move to `target` between `t` and `to`
const CURSOR_PATH = [
  { t: 0, target: "rest" },
  { t: 4300, to: 5100, target: "newProject" },
  { t: 6900, to: 7600, target: "createBtn" },
  { t: 8300, to: 9200, target: "rest" },
  { t: 9800, to: 10400, target: "status0" },
  { t: 11400, to: 11900, target: "status1" },
  { t: 12200, to: 12700, target: "status2" },
  { t: 13700, to: 14300, target: "commentBox" },
  { t: 16400, to: 16900, target: "postBtn" },
  { t: 17600, to: 18600, target: "rest" },
];
const CLICKS = [5200, 7750, 10500, 11200, 12000, 12800, 14400, 17000];

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => 1 - Math.pow(1 - clamp01(v), 3);
// Fades driven by the demo clock rather than CSS animations, so every part
// stays in sync with the timeline (and never freezes half-way)
const fadeIn = (t, since, ms = 400) => {
  const k = ease((t - since) / ms);
  return { opacity: k, transform: `translateY(${(1 - k) * 6}px)` };
};
const popIn = (t, since, ms = 250) => {
  const k = ease((t - since) / ms);
  return { opacity: k, transform: `scale(${0.96 + 0.04 * k})` };
};
const typed = (text, t, start, msPerChar) =>
  text.slice(0, Math.max(0, Math.floor((t - start) / msPerChar)));

/* ---------- small building blocks, styled like the real app ---------- */

// Renders a lucide icon component passed as a value
const Glyph = (props) => {
  const { icon: IconComponent, ...rest } = props;
  return <IconComponent {...rest} />;
};

const projectStatusStyle = {
  ACTIVE: "bg-emerald-500 text-white",
  PLANNING: "bg-zinc-200 text-zinc-700 dark:bg-zinc-600 dark:text-zinc-100",
  COMPLETED: "bg-blue-500 text-white",
};

const taskStatusStyle = {
  TODO: "bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200",
  IN_PROGRESS: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400",
  DONE: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400",
};

const Badge = ({ className, children }) => (
  <span className={`rounded px-2 py-0.5 text-[11px] font-medium uppercase ${className}`}>
    {children}
  </span>
);

const Card = ({ className = "", children }) => (
  <div
    className={`rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 ${className}`}
  >
    {children}
  </div>
);

const StatCard = ({ label, value, hint, icon, tone }) => {
  const Icon = icon;
  return (
  <Card className="p-4">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-[13px] text-zinc-500 dark:text-zinc-400">{label}</p>
        <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-white">{value}</p>
        <p className="mt-1 text-[11px] text-zinc-400">{hint}</p>
      </div>
      <span className={`grid size-9 place-items-center rounded-lg ${tone}`}>
        <Icon className="size-4" />
      </span>
    </div>
  </Card>
);
};

const Progress = ({ value, smooth = false }) => (
  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
    <div
      className={`h-full rounded-full bg-blue-500 ${smooth ? "transition-[width] duration-700 ease-out" : ""}`}
      style={{ width: `${value}%` }}
    />
  </div>
);

const Sidebar = ({ t, active, projectCount, expanded }) => (
  <aside className="flex w-[230px] shrink-0 flex-col border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
    <div className="flex items-center gap-2.5 border-b border-zinc-200 dark:border-zinc-800 px-4 py-4">
      <span className="grid size-8 place-items-center rounded-md bg-gradient-to-br from-blue-500 to-fuchsia-500 text-sm font-semibold text-white">
        É
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-zinc-900 dark:text-white">Équipe Produit</p>
        <p className="text-[11px] text-zinc-500">3 workspaces</p>
      </div>
      <ChevronDownIcon className="size-4 text-zinc-400" />
    </div>
    <nav className="space-y-0.5 p-3">
      {[
        { icon: LayoutDashboardIcon, label: "Dashboard", key: "dashboard" },
        { icon: FolderOpenIcon, label: "Projects", key: "projects" },
        { icon: UsersIcon, label: "Team", key: "team" },
        { icon: SettingsIcon, label: "Settings", key: "settings" },
      ].map((item) => (
        <div
          key={item.key}
          className={`flex items-center gap-3 rounded px-3 py-2 text-[13px] ${
            active === item.key
              ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white"
              : "text-zinc-600 dark:text-zinc-300"
          }`}
        >
          <item.icon className="size-4" />
          {item.label}
        </div>
      ))}
    </nav>
    <div className="flex items-center gap-2 px-6 py-2 text-[13px] text-zinc-600 dark:text-zinc-300">
      <SquareCheckBigIcon className="size-4" />
      My Tasks
      <span className="rounded bg-zinc-200 dark:bg-zinc-800 px-1.5 text-[11px]">3</span>
    </div>
    <p className="mt-4 px-6 text-[11px] font-medium uppercase tracking-wider text-zinc-400">Projects</p>
    <div className="mt-1 space-y-0.5 px-3">
      {["Site e-commerce", "Identité visuelle", "Application mobile", "CRM LaunchPad"]
        .slice(4 - projectCount)
        .map((name) => (
          <div key={name}>
            <div
              className="flex items-center gap-2 px-3 py-1.5 text-[13px] text-zinc-700 dark:text-zinc-300"
              style={name === NEW_PROJECT_NAME && t < 9000 ? fadeIn(t, 8000) : undefined}
            >
              <ChevronRightIcon className="size-3 text-zinc-400" />
              <span className="size-1.5 rounded-full bg-blue-500" />
              <span className="truncate">{name}</span>
            </div>
            {expanded === name && (
              <div className="ml-9 space-y-0.5 border-l border-zinc-200 dark:border-zinc-800 pl-3">
                {[
                  [ZapIcon, "Tasks"],
                  [BarChart3Icon, "Analytics"],
                  [CalendarIcon, "Calendar"],
                ].map(([icon, label], i) => (
                  <p
                    key={label}
                    className={`flex items-center gap-2 rounded px-2 py-1 text-[12px] ${i === 0 ? "bg-blue-500/10 text-blue-500" : "text-zinc-500"}`}
                  >
                    <Glyph icon={icon} className="size-3" /> {label}
                  </p>
                ))}
              </div>
            )}
          </div>
        ))}
    </div>
  </aside>
);

const Topbar = () => (
  <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-8 py-3">
    <div className="flex w-72 items-center gap-2 rounded-md border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-[13px] text-zinc-400">
      <SearchIcon className="size-3.5" /> Search projects , tasks...
    </div>
    <div className="flex items-center gap-3">
      <span className="grid size-8 place-items-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
        <SunIcon className="size-4 text-yellow-400" />
      </span>
      <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-amber-400 to-rose-500 text-[11px] font-semibold text-white">
        AL
      </span>
    </div>
  </div>
);

const Toast = ({ t, since, icon, tone, children }) => {
  const Icon = icon;
  return (
  <div style={popIn(t, since)} className="whitespace-nowrap absolute left-1/2 top-4 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2.5 text-[13px] text-zinc-800 dark:text-zinc-100 shadow-lg">
    <Icon className={`size-4 ${tone}`} />
    {children}
  </div>
);
};

/* ---------- the three views ---------- */

const baseProjects = [
  { name: "Identité visuelle", desc: "Nouvelle charte graphique et typographie", status: "ACTIVE", progress: 40, members: 2, date: "23 avr. 2026" },
  { name: "Application mobile", desc: "Version iOS et Android de l'app client", status: "PLANNING", progress: 10, members: 3, date: "22 mai 2026" },
  { name: "CRM LaunchPad", desc: "Pipeline commercial et automatisations", status: "COMPLETED", progress: 100, members: 4, date: "12 mars 2026" },
];

const DashboardView = ({ t, setRef }) => {
  const fill = ease((t - 200) / 1500);
  const created = t >= 8000;
  const modalOpen = t >= 5300 && t < 8000;
  const projects = created
    ? [{ name: NEW_PROJECT_NAME, desc: "Boutique en ligne et paiement", status: "PLANNING", progress: 0, members: 3, date: "30 juin 2026", isNew: true }, ...baseProjects]
    : baseProjects;
  const typedName = typed(NEW_PROJECT_NAME, t, 5600, 70);

  return (
    <div className="relative flex-1 overflow-hidden">
      <div className="px-10 py-7" style={fadeIn(t, 0)}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xl font-semibold text-zinc-900 dark:text-white">Welcome back, Alex</p>
            <p className="text-[13px] text-zinc-500">Here's what's happening with your projects today</p>
          </div>
          <button
            ref={setRef("newProject")}
            className={`flex items-center gap-1.5 rounded-md bg-blue-500 px-4 py-2 text-[13px] font-medium text-white transition ${t >= 5150 && t < 5350 ? "scale-95" : ""}`}
          >
            <PlusIcon className="size-4" /> New Project
          </button>
        </div>

        <div className="mt-6 grid grid-cols-4 gap-4">
          <StatCard label="Total Projects" value={Math.round((created ? 4 : 3) * fill)} hint="projects in workspace" icon={FolderOpenIcon} tone="bg-blue-500/10 text-blue-500" />
          <StatCard label="Completed Projects" value={Math.round(1 * fill)} hint={`of ${created ? 4 : 3} total`} icon={CheckCircle2Icon} tone="bg-emerald-500/10 text-emerald-500" />
          <StatCard label="My Tasks" value={Math.round(3 * fill)} hint="assigned to me" icon={UsersIcon} tone="bg-violet-500/10 text-violet-500" />
          <StatCard label="Overdue" value={0} hint="need attention" icon={AlertTriangleIcon} tone="bg-amber-500/10 text-amber-500" />
        </div>

        <div className="mt-6 grid grid-cols-[1fr_280px] gap-5">
          <Card>
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-5 py-3">
              <p className="text-sm font-medium text-zinc-900 dark:text-white">Project Overview</p>
              <p className="text-[12px] text-zinc-500">View all →</p>
            </div>
            {projects.slice(0, 3).map((p) => (
              <div
                key={p.name}
                className={`border-b last:border-0 border-zinc-100 dark:border-zinc-800 px-5 py-3.5 ${p.isNew ? "bg-blue-500/[0.04]" : ""}`}
                style={p.isNew ? fadeIn(t, 8000) : undefined}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-zinc-900 dark:text-white">{p.name}</p>
                  <Badge className={projectStatusStyle[p.status]}>{p.status}</Badge>
                </div>
                <p className="mt-0.5 text-[12px] text-zinc-500">{p.desc}</p>
                <div className="mt-2 flex items-center gap-3 text-[11px] text-zinc-400">
                  <span className="flex items-center gap-1"><UsersIcon className="size-3" /> {p.members} members</span>
                  <span className="flex items-center gap-1"><CalendarIcon className="size-3" /> {p.date}</span>
                  <span className="ml-auto">{Math.round(p.progress * fill)}%</span>
                </div>
                <div className="mt-1.5">
                  <Progress value={p.progress * fill} />
                </div>
              </div>
            ))}
          </Card>

          <Card>
            <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 px-4 py-3">
              <UsersIcon className="size-4 text-zinc-400" />
              <p className="text-sm font-medium text-zinc-900 dark:text-white">My Tasks</p>
              <span className="ml-auto rounded bg-emerald-500/15 px-1.5 text-[11px] text-emerald-500">3</span>
            </div>
            <div className="space-y-2 p-3">
              {[
                ["Maquette page d'accueil", "FEATURE · HIGH Priority"],
                ["Corriger le panier", "BUG · HIGH Priority"],
                ["Rédiger la doc API", "TASK · MEDIUM Priority"],
              ].map(([title, meta], i) => (
                <div
                  key={title}
                  className="rounded-md bg-zinc-50 dark:bg-zinc-800/50 px-3 py-2.5"
                  style={{ opacity: ease((t - 400 - i * 200) / 500) }}
                >
                  <p className="text-[13px] font-medium text-zinc-800 dark:text-zinc-100">{title}</p>
                  <p className="text-[11px] text-zinc-500">{meta}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Create project modal */}
      {modalOpen && (
        <div className="absolute inset-0 z-10 grid place-items-center bg-black/40 backdrop-blur-[2px]">
          <div style={popIn(t, 5300)} className="w-[420px] rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-5 text-left shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-lg font-semibold text-zinc-900 dark:text-white">Create New Project</p>
                <p className="text-[12px] text-zinc-500">In workspace: <span className="text-blue-500">Équipe Produit</span></p>
              </div>
              <XIcon className="size-4 text-zinc-400" />
            </div>
            <p className="mt-4 text-[12px] font-medium text-zinc-700 dark:text-zinc-300">Project Name</p>
            <div className={`mt-1 rounded-md border px-3 py-2 text-[13px] ${typedName ? "border-blue-500 text-zinc-900 dark:text-white" : "border-zinc-300 dark:border-zinc-700 text-zinc-400"}`}>
              {typedName || "Enter project name"}
              {t >= 5600 && t < 7000 && <span className="ml-px inline-block h-3.5 w-px animate-pulse bg-blue-500 align-middle" />}
            </div>
            <p className="mt-3 text-[12px] font-medium text-zinc-700 dark:text-zinc-300">Description</p>
            <div className="mt-1 h-12 rounded-md border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-[13px] text-zinc-400">
              {t >= 6700 ? <span className="text-zinc-900 dark:text-white">Boutique en ligne et paiement</span> : "Describe your project"}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {[["Status", "Planning"], ["Priority", "High"]].map(([label, value]) => (
                <div key={label}>
                  <p className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">{label}</p>
                  <div className="mt-1 flex items-center justify-between rounded-md border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-[13px] text-zinc-800 dark:text-zinc-200">
                    {value} <ChevronDownIcon className="size-3.5" />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <span className="rounded-md border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-[13px] text-zinc-700 dark:text-zinc-300">Cancel</span>
              <span
                ref={setRef("createBtn")}
                className={`rounded-md bg-blue-500 px-3 py-2 text-[13px] font-medium text-white transition ${t >= 7700 ? "scale-95 bg-blue-600" : ""}`}
              >
                Create Project
              </span>
            </div>
          </div>
        </div>
      )}

      {t >= 8000 && t < 9400 && (
        <Toast t={t} since={8000} icon={CheckCircle2Icon} tone="text-emerald-500">Project created successfully</Toast>
      )}
    </div>
  );
};

const projectTasks = [
  { title: "Maquette de la page d'accueil", type: "FEATURE", who: "AL" },
  { title: "Intégrer le paiement", type: "FEATURE", who: "SA" },
  { title: "Corriger le calcul du panier", type: "BUG", who: "TO" },
];

// Each task's status at time t (clicks on the status pills)
const taskStatuses = (t) => [
  t >= 11200 ? "DONE" : t >= 10500 ? "IN_PROGRESS" : "TODO",
  t >= 12000 ? "IN_PROGRESS" : "TODO",
  t >= 12800 ? "DONE" : "TODO",
];

const ProjectView = ({ t, setRef }) => {
  const statuses = taskStatuses(t);
  const done = statuses.filter((s) => s === "DONE").length;
  const inProgress = statuses.filter((s) => s === "IN_PROGRESS").length;
  const projectStatus = t >= 10500 ? "ACTIVE" : "PLANNING";

  return (
    <div className="flex-1 px-10 py-7" style={fadeIn(t, 9500)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="grid size-7 place-items-center rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500">←</span>
          <p className="text-xl font-semibold text-zinc-900 dark:text-white">{NEW_PROJECT_NAME}</p>
          <Badge className={projectStatusStyle[projectStatus]}>{projectStatus}</Badge>
        </div>
        <span className="flex items-center gap-1.5 rounded-md bg-blue-500 px-4 py-2 text-[13px] font-medium text-white">
          <PlusIcon className="size-4" /> New Task
        </span>
      </div>

      <div className="mt-6 grid grid-cols-4 gap-4">
        {[
          ["Total Tasks", 3, "text-zinc-900 dark:text-white"],
          ["Completed", done, "text-emerald-500"],
          ["In Progress", inProgress, "text-amber-500"],
          ["Team Members", 3, "text-blue-500"],
        ].map(([label, value, color]) => (
          <Card key={label} className="p-4">
            <div className="flex justify-between">
              <p className="text-[13px] text-zinc-500 dark:text-zinc-400">{label}</p>
              <ZapIcon className="size-4 text-zinc-400" />
            </div>
            <p className={`mt-1 text-2xl font-semibold ${color}`}>{value}</p>
          </Card>
        ))}
      </div>

      <div className="mt-5 flex gap-1 rounded-md border border-zinc-200 dark:border-zinc-800 p-1 text-[13px]">
        {[
          [ZapIcon, "Tasks"],
          [BarChart3Icon, "Analytics"],
          [CalendarIcon, "Calendar"],
          [SettingsIcon, "Settings"],
        ].map(([icon, label], i) => (
          <span
            key={label}
            className={`flex items-center gap-1.5 rounded px-3 py-1.5 ${i === 0 ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white" : "text-zinc-500"}`}
          >
            <Glyph icon={icon} className="size-3.5" /> {label}
          </span>
        ))}
      </div>

      <Card className="mt-5">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-5 py-3">
          <p className="text-sm font-medium text-zinc-900 dark:text-white">Progression</p>
          <div className="flex w-64 items-center gap-3">
            <Progress value={(done / 3) * 100} smooth />
            <span className="w-9 text-right text-[12px] text-zinc-500">{Math.round((done / 3) * 100)}%</span>
          </div>
        </div>
        {projectTasks.map((task, i) => {
          const status = statuses[i];
          const pressed = [10500, 11200, 12000, 12800].some((c) => t >= c - 60 && t < c + 140);
          return (
            <div
              key={task.title}
              className="grid grid-cols-[1fr_110px_130px_40px] items-center gap-3 border-b last:border-0 border-zinc-100 dark:border-zinc-800 px-5 py-3"
            >
              <p className={`text-[13px] ${status === "DONE" ? "text-zinc-400 line-through" : "text-zinc-800 dark:text-zinc-100"}`}>
                {task.title}
              </p>
              <span className={`w-fit rounded px-1.5 py-0.5 text-[11px] font-medium ${task.type === "BUG" ? "bg-red-500/10 text-red-500" : "bg-blue-500/10 text-blue-500"}`}>
                {task.type}
              </span>
              <span
                ref={setRef(`status${i}`)}
                className={`flex w-fit items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${taskStatusStyle[status]} ${pressed ? "ring-2 ring-blue-500/40" : ""}`}
              >
                {status.replace("_", " ")} <ChevronDownIcon className="size-3" />
              </span>
              <span className="grid size-7 place-items-center rounded-full bg-zinc-200 dark:bg-zinc-700 text-[10px] font-semibold text-zinc-700 dark:text-zinc-200">
                {task.who}
              </span>
            </div>
          );
        })}
      </Card>
    </div>
  );
};

const TaskView = ({ t, setRef }) => {
  const posted = t >= 17050;
  const draft = posted ? "" : typed(COMMENT_TEXT, t, 14500, 40);
  const focused = t >= 14400 && !posted;

  const comments = [
    { who: "SA", name: "Sarah", time: "il y a 2 h", text: "La maquette est validée par le client 👍" },
    ...(posted ? [{ who: "AL", name: "Alex", time: "à l'instant", text: COMMENT_TEXT, isNew: true }] : []),
  ];

  return (
    <div className="relative flex-1 overflow-hidden">
      <div className="grid grid-cols-[1fr_330px] gap-5 px-10 py-7" style={fadeIn(t, 13500)}>
        <Card className="flex h-[540px] flex-col p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-white">
            <MessageCircleIcon className="size-4" /> Task Discussion ({comments.length})
          </p>
          <div className="mt-4 flex-1 space-y-3">
            {comments.map((c) => (
              <div key={c.text} className="flex gap-3" style={c.isNew ? fadeIn(t, 17050) : undefined}>
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-violet-500 text-[11px] font-semibold text-white">
                  {c.who}
                </span>
                <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800/60 px-3 py-2">
                  <p className="text-[12px] font-medium text-zinc-800 dark:text-zinc-100">
                    {c.name} <span className="font-normal text-zinc-400">· {c.time}</span>
                  </p>
                  <p className="text-[13px] text-zinc-700 dark:text-zinc-300">{c.text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-end gap-3">
            <div
              ref={setRef("commentBox")}
              className={`h-16 flex-1 rounded-md border px-3 py-2 text-[13px] ${focused ? "border-blue-500" : "border-zinc-300 dark:border-zinc-700"} ${draft ? "text-zinc-900 dark:text-white" : "text-zinc-400"}`}
            >
              {draft || "Write a comment..."}
              {focused && <span className="ml-px inline-block h-3.5 w-px animate-pulse bg-blue-500 align-middle" />}
            </div>
            <span
              ref={setRef("postBtn")}
              className={`rounded-md bg-blue-500 px-4 py-2 text-[13px] font-medium text-white transition ${t >= 16950 && t < 17150 ? "scale-95" : ""}`}
            >
              Post
            </span>
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <p className="text-base font-semibold text-zinc-900 dark:text-white">Intégrer le paiement</p>
            <div className="mt-2 flex gap-1.5">
              <Badge className={taskStatusStyle.IN_PROGRESS}>In progress</Badge>
              <Badge className="bg-blue-500/10 text-blue-500">Feature</Badge>
              <Badge className="bg-red-500/10 text-red-500">High</Badge>
            </div>
            <p className="mt-3 text-[13px] text-zinc-500">Paiement par carte et confirmation de commande par e-mail.</p>
            <div className="mt-4 flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800 pt-3 text-[12px] text-zinc-600 dark:text-zinc-300">
              <span className="flex items-center gap-2">
                <span className="grid size-6 place-items-center rounded-full bg-gradient-to-br from-amber-400 to-rose-500 text-[10px] font-semibold text-white">SA</span>
                Sarah
              </span>
              <span className="flex items-center gap-1"><ClockIcon className="size-3.5" /> Due : demain</span>
            </div>
          </Card>
          <Card className="p-5">
            <p className="text-base font-semibold text-zinc-900 dark:text-white">Project Details</p>
            <p className="mt-2 text-[13px] text-zinc-700 dark:text-zinc-300">{NEW_PROJECT_NAME}</p>
            <p className="mt-1 text-[12px] text-zinc-500">Status: ACTIVE · Priority: HIGH · Progress: 66%</p>
          </Card>
        </div>
      </div>

      {t >= 17300 && (
        <Toast t={t} since={17300} icon={MailIcon} tone="text-blue-500">
          Rappel envoyé à Sarah : « Intégrer le paiement » arrive à échéance demain
        </Toast>
      )}
    </div>
  );
};

/* ---------- player ---------- */

const ProductDemo = () => {
  const wrapperRef = useRef(null);
  const stageRef = useRef(null);
  const targets = useRef({});
  const positions = useRef({});
  const [scale, setScale] = useState(1);
  const [frame, setFrame] = useState({ t: STATIC_FRAME_MS, x: 0, y: 0, cursor: false });
  // Where the clock was, to resume from there when scrolled back into view
  const frameT = useRef(0);

  // Callback refs that remember the element of each cursor target
  const setRef = (name) => (el) => {
    if (el) targets.current[name] = el;
    else delete targets.current[name];
  };

  // Fit the fixed-size stage into the available width
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const observer = new ResizeObserver(([entry]) => {
      setScale(Math.min(1, entry.contentRect.width / DESIGN_WIDTH));
    });
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  // Animation clock: runs only while visible, never with reduced motion.
  // In development, ?demo-t=<ms> freezes the demo on that moment (handy to
  // check a scene); the check is removed from production builds.
  useEffect(() => {
    const frozenAt = import.meta.env.DEV
      ? Number(new URLSearchParams(window.location.search).get("demo-t"))
      : 0;
    const frozen = frozenAt > 0;
    if (!frozen && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let last = 0;
    let visible = false;
    let startedAt = performance.now();

    const pointOf = (name) => {
      const stage = stageRef.current;
      if (name === "rest" || !stage) {
        return { x: DESIGN_WIDTH * 0.72, y: DESIGN_HEIGHT * 0.86 };
      }
      const el = targets.current[name];
      if (el) {
        const s = stage.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        const k = s.width / DESIGN_WIDTH;
        positions.current[name] = {
          x: (r.left - s.left + r.width / 2) / k,
          y: (r.top - s.top + r.height / 2) / k,
        };
      }
      return positions.current[name] || pointOf("rest");
    };

    const cursorAt = (t) => {
      let i = 0;
      while (i + 1 < CURSOR_PATH.length && CURSOR_PATH[i + 1].t <= t) i++;
      const step = CURSOR_PATH[i];
      const to = pointOf(step.target);
      if (!step.to || t >= step.to || i === 0) return to;
      const from = pointOf(CURSOR_PATH[i - 1].target);
      const k = ease((t - step.t) / (step.to - step.t));
      return { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 33) return; // ~30 fps is plenty for this demo
      last = now;
      const t = frozen ? frozenAt % LOOP_MS : (now - startedAt) % LOOP_MS;
      frameT.current = t;
      const { x, y } = cursorAt(t);
      setFrame({ t, x, y, cursor: true });
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !visible) {
        visible = true;
        startedAt = performance.now() - frameT.current;
        raf = requestAnimationFrame(tick);
      } else if (!entry.isIntersecting && visible) {
        visible = false;
        cancelAnimationFrame(raf);
      }
    });
    observer.observe(wrapperRef.current);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);


  const { t } = frame;
  const view = t < 9500 ? "dashboard" : t < 13500 ? "project" : "task";
  const clicking = CLICKS.find((c) => t >= c && t < c + 500);

  return (
    <div ref={wrapperRef} className="w-full" style={{ height: DESIGN_HEIGHT * scale + 46 * scale }} aria-hidden="true">
      <div
        className="origin-top-left overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-left shadow-2xl shadow-zinc-900/10 dark:shadow-black/40"
        style={{ width: DESIGN_WIDTH, transform: `scale(${scale})` }}
      >
        {/* window bar */}
        <div className="flex h-[46px] items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 px-4">
          <span className="size-3 rounded-full bg-red-400" />
          <span className="size-3 rounded-full bg-yellow-400" />
          <span className="size-3 rounded-full bg-green-400" />
          <span className="mx-auto rounded-md border border-zinc-200 dark:border-zinc-800 px-3 py-0.5 text-xs text-zinc-500">
            {view === "dashboard" ? "app / dashboard" : view === "project" ? "app / projects / site-e-commerce" : "app / tasks / integrer-le-paiement"}
          </span>
        </div>

        <div ref={stageRef} className="relative flex" style={{ height: DESIGN_HEIGHT }}>
          <Sidebar
            t={t}
            active={view === "dashboard" ? "dashboard" : "projects"}
            projectCount={t >= 8000 ? 4 : 3}
            expanded={view === "dashboard" ? null : NEW_PROJECT_NAME}
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar />
            {view === "dashboard" && <DashboardView key="dashboard" t={t} setRef={setRef} />}
            {view === "project" && <ProjectView key="project" t={t} setRef={setRef} />}
            {view === "task" && <TaskView key="task" t={t} setRef={setRef} />}
          </div>

          {/* cursor */}
          {frame.cursor && (
            <div
              className="pointer-events-none absolute left-0 top-0 z-30"
              style={{ transform: `translate(${frame.x}px, ${frame.y}px)` }}
            >
              {clicking !== undefined && (
                <span
                  className="absolute left-0 top-0 size-10 rounded-full bg-blue-500/50"
                  style={{
                    opacity: 0.55 * (1 - (t - clicking) / 500),
                    transform: `translate(-50%, -50%) scale(${0.3 + 1.3 * ((t - clicking) / 500)})`,
                  }}
                />
              )}
              <svg width="22" height="22" viewBox="0 0 24 24" className="-translate-x-[3px] -translate-y-[2px] drop-shadow-md">
                <path d="M4 2l15 11-7 1.2L8.6 21z" fill="#fff" stroke="#18181b" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDemo;
