import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth, useClerk, useOrganizationList, useUser } from "@clerk/react";
import {
  ArrowRightIcon,
  BuildingIcon,
  CheckIcon,
  Loader2Icon,
  LogOutIcon,
  MailIcon,
  PartyPopperIcon,
  RefreshCwIcon,
} from "lucide-react";
import BrandLogo from "../components/BrandLogo";
import ThemeToggle from "../components/ThemeToggle";
import api from "../configs/api";

const STEPS = ["Bienvenue", "Workspace", "C'est prêt"];
const SYNC_INTERVAL_MS = 1500;
const SYNC_TIMEOUT_MS = 30000;

const slugify = (value) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const StepIndicator = ({ current }) => (
  <ol className="flex items-center justify-center gap-2">
    {STEPS.map((label, index) => {
      const done = index < current;
      const active = index === current;
      return (
        <li key={label} className="flex items-center gap-2">
          <span
            className={`grid size-6 place-items-center rounded-full text-xs font-semibold transition ${
              done
                ? "bg-blue-500 text-white"
                : active
                  ? "bg-blue-500/15 text-blue-500 ring-1 ring-blue-500"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400"
            }`}
          >
            {done ? <CheckIcon className="size-3.5" /> : index + 1}
          </span>
          <span
            className={`hidden sm:inline text-xs font-medium ${active ? "text-zinc-900 dark:text-white" : "text-zinc-400"}`}
          >
            {label}
          </span>
          {index < STEPS.length - 1 && (
            <span className={`h-px w-8 ${done ? "bg-blue-500" : "bg-zinc-200 dark:bg-zinc-800"}`} />
          )}
        </li>
      );
    })}
  </ol>
);

const Onboarding = () => {
  const { user, isLoaded: userLoaded } = useUser();
  const { getToken } = useAuth();
  const { signOut } = useClerk();
  const { createOrganization, setActive, userInvitations, isLoaded } =
    useOrganizationList({ userInvitations: true });
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // "idle" | "syncing" | "ready" | "timeout"
  const [sync, setSync] = useState("idle");
  const [workspaceId, setWorkspaceId] = useState(null);
  const pollRef = useRef(null);

  const invitations = userInvitations?.data || [];
  const slug = slugify(name);

  // Stop polling when leaving the page
  useEffect(() => () => clearTimeout(pollRef.current), []);

  // The workspace is written to our database by a Clerk webhook (Inngest),
  // a few seconds after Clerk creates the organization: wait until it shows up
  const waitForWorkspace = (organizationId) => {
    clearTimeout(pollRef.current);
    setSync("syncing");
    const startedAt = Date.now();

    const check = async () => {
      try {
        const token = await getToken();
        const { data } = await api.get("/api/workspaces", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (data.workspaces?.some((w) => w.id === organizationId)) {
          localStorage.setItem("currentWorkspaceId", organizationId);
          setSync("ready");
          return;
        }
      } catch {
        // network or auth hiccup: try again until the timeout
      }

      if (Date.now() - startedAt > SYNC_TIMEOUT_MS) {
        setSync("timeout");
      } else {
        pollRef.current = setTimeout(check, SYNC_INTERVAL_MS);
      }
    };

    check();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Le nom doit contenir au moins 2 caractères.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const organization = await createOrganization({ name: name.trim() });
      await setActive({ organization: organization.id });
      setWorkspaceId(organization.id);
      setStep(2);
      waitForWorkspace(organization.id);
    } catch (err) {
      setError(
        err?.errors?.[0]?.longMessage ||
          err?.errors?.[0]?.message ||
          "Impossible de créer le workspace. Réessayez.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoin = async (invitation) => {
    setError("");
    setSubmitting(true);
    try {
      await invitation.accept();
      const organizationId = invitation.publicOrganizationData.id;
      await setActive({ organization: organizationId });
      setWorkspaceId(organizationId);
      setStep(2);
      waitForWorkspace(organizationId);
    } catch (err) {
      setError(
        err?.errors?.[0]?.longMessage || "Impossible d'accepter l'invitation.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // The dashboard layout reloads the workspaces when it mounts
  const goToDashboard = () => navigate("/", { replace: true });

  if (userLoaded && !user) return <Navigate to="/sign-in" replace />;

  return (
    <div className="relative min-h-screen overflow-hidden bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <div className="pointer-events-none absolute inset-0 -z-0">
        <div className="absolute left-1/2 top-[-10rem] size-[36rem] -translate-x-1/2 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="absolute right-[-8rem] bottom-[-8rem] size-[28rem] rounded-full bg-fuchsia-500/10 blur-3xl" />
      </div>

      <header className="relative flex items-center justify-between px-6 py-5 sm:px-10">
        <BrandLogo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => signOut({ redirectUrl: "/" })}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition"
          >
            <LogOutIcon className="size-4" />
            <span className="hidden sm:inline">Se déconnecter</span>
          </button>
        </div>
      </header>

      <main className="relative mx-auto flex max-w-lg flex-col px-6 pb-16 pt-6 sm:pt-12">
        <StepIndicator current={step} />

        <div className="mt-10 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 p-7 sm:p-9 shadow-xl shadow-zinc-900/5 dark:shadow-black/30 backdrop-blur">
          {/* Step 1: welcome */}
          {step === 0 && (
            <div>
              <p className="text-3xl">👋</p>
              <h1 className="mt-4 text-2xl font-semibold tracking-tight">
                Bienvenue{user?.firstName ? `, ${user.firstName}` : ""} !
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Tout commence par un <strong className="text-zinc-900 dark:text-white">workspace</strong> :
                l'espace de votre équipe, où vivent vos projets, vos tâches et vos membres.
              </p>

              {isLoaded && invitations.length > 0 && (
                <div className="mt-6 space-y-2">
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Vous avez été invité
                  </p>
                  {invitations.map((invitation) => (
                    <div
                      key={invitation.id}
                      className="flex items-center gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 p-3"
                    >
                      <img
                        src={invitation.publicOrganizationData.imageUrl}
                        alt=""
                        className="size-9 rounded-lg"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {invitation.publicOrganizationData.name}
                        </p>
                        <p className="flex items-center gap-1 text-xs text-zinc-500">
                          <MailIcon className="size-3" /> Invitation en attente
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleJoin(invitation)}
                        className="rounded-lg bg-zinc-900 dark:bg-white px-3 py-1.5 text-xs font-medium text-white dark:text-zinc-900 hover:opacity-90 disabled:opacity-50 transition"
                      >
                        Rejoindre
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

              <button
                type="button"
                onClick={() => setStep(1)}
                className="group mt-8 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-600 transition"
              >
                {invitations.length > 0 ? "Créer mon propre workspace" : "Créer mon workspace"}
                <ArrowRightIcon className="size-4 transition group-hover:translate-x-0.5" />
              </button>
            </div>
          )}

          {/* Step 2: create the workspace */}
          {step === 1 && (
            <form onSubmit={handleCreate}>
              <span className="grid size-11 place-items-center rounded-xl bg-blue-500/10 text-blue-500">
                <BuildingIcon className="size-5" />
              </span>
              <h1 className="mt-4 text-2xl font-semibold tracking-tight">Nommez votre workspace</h1>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Le nom de votre équipe ou de votre entreprise. Vous pourrez le modifier plus tard.
              </p>

              <label htmlFor="workspace-name" className="mt-7 block text-sm font-medium">
                Nom du workspace
              </label>
              <input
                id="workspace-name"
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                placeholder="Ex. Équipe Produit"
                className="mt-2 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2.5 text-sm placeholder-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
              />
              <p className="mt-2 text-xs text-zinc-500">
                Identifiant : <span className="font-mono">{slug || "mon-workspace"}</span>
              </p>

              {/* live preview of how it will look in the sidebar */}
              <div className="mt-6 flex items-center gap-3 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-3">
                <span className="grid size-9 place-items-center rounded-lg bg-gradient-to-br from-blue-500 to-fuchsia-500 text-sm font-semibold text-white">
                  {(name.trim()[0] || "W").toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{name.trim() || "Mon workspace"}</p>
                  <p className="text-xs text-zinc-500">1 membre · vous (admin)</p>
                </div>
              </div>

              {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

              <div className="mt-8 flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="rounded-lg border border-zinc-300 dark:border-zinc-700 px-4 py-2.5 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 transition"
                >
                  Retour
                </button>
                <button
                  type="submit"
                  disabled={submitting || !isLoaded}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-60 transition"
                >
                  {submitting && <Loader2Icon className="size-4 animate-spin" />}
                  Créer le workspace
                </button>
              </div>
            </form>
          )}

          {/* Step 3: wait for the database, then go */}
          {step === 2 && (
            <div className="text-center">
              {sync === "syncing" && (
                <>
                  <Loader2Icon className="mx-auto size-10 animate-spin text-blue-500" />
                  <h1 className="mt-5 text-2xl font-semibold tracking-tight">Préparation de votre workspace…</h1>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                    Cela ne prend que quelques secondes.
                  </p>
                </>
              )}

              {sync === "ready" && (
                <>
                  <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-500">
                    <PartyPopperIcon className="size-7" />
                  </span>
                  <h1 className="mt-5 text-2xl font-semibold tracking-tight">Tout est prêt !</h1>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                    Créez votre premier projet, puis invitez votre équipe depuis la page Team.
                  </p>
                  <button
                    type="button"
                    onClick={goToDashboard}
                    className="group mt-8 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-600 transition"
                  >
                    Aller au dashboard
                    <ArrowRightIcon className="size-4 transition group-hover:translate-x-0.5" />
                  </button>
                </>
              )}

              {sync === "timeout" && (
                <>
                  <h1 className="text-2xl font-semibold tracking-tight">Ça prend plus de temps que prévu</h1>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                    Votre workspace est créé, mais il n'est pas encore disponible. Réessayez dans un instant.
                  </p>
                  <button
                    type="button"
                    onClick={() => waitForWorkspace(workspaceId)}
                    className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 px-4 py-2.5 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 transition"
                  >
                    <RefreshCwIcon className="size-4" />
                    Réessayer
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Onboarding;
