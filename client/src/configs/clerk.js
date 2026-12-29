import { frFR } from "@clerk/localizations";

// French texts for every Clerk component, with a few wordings adapted to the app
export const clerkLocalization = {
  ...frFR,
  // missing from frFR at the time of writing
  formFieldInputPlaceholder__signUpPassword: "Créez un mot de passe",
  signIn: {
    ...frFR.signIn,
    start: {
      ...frFR.signIn?.start,
      title: "Bon retour parmi nous",
      subtitle: "Connectez-vous pour retrouver vos projets",
    },
  },
  signUp: {
    ...frFR.signUp,
    start: {
      ...frFR.signUp?.start,
      title: "Créez votre compte",
      subtitle: "Gratuit, et prêt en moins d'une minute",
    },
  },
};

// Shared look for Clerk components (sign-in, sign-up, modals, user button),
// matching the app: Outfit font, zinc neutrals, blue-500 accent.
export const getClerkAppearance = (theme) => {
  const dark = theme === "dark";

  return {
    // Clerk's CSS goes in the "clerk" layer, declared before Tailwind's
    // utilities in index.css, so the classes below can override it
    cssLayerName: "clerk",
    variables: {
      colorPrimary: "#3b82f6",
      colorDanger: "#ef4444",
      colorBackground: dark ? "#18181b" : "#ffffff",
      colorForeground: dark ? "#f4f4f5" : "#18181b",
      colorMutedForeground: dark ? "#a1a1aa" : "#71717a",
      colorInput: dark ? "#09090b" : "#ffffff",
      colorInputForeground: dark ? "#f4f4f5" : "#18181b",
      colorNeutral: dark ? "#ffffff" : "#18181b",
      colorBorder: dark ? "#3f3f46" : "#e4e4e7",
      colorRing: "#3b82f6",
      // Older variable names, kept for Clerk UI versions that still read them
      colorText: dark ? "#f4f4f5" : "#18181b",
      colorTextSecondary: dark ? "#a1a1aa" : "#71717a",
      colorInputBackground: dark ? "#09090b" : "#ffffff",
      colorInputText: dark ? "#f4f4f5" : "#18181b",
      fontFamily: "Outfit, sans-serif",
      borderRadius: "0.5rem",
    },
    layout: {
      socialButtonsVariant: "blockButton",
      logoPlacement: "none",
    },
    elements: {
      headerTitle: "text-2xl font-semibold tracking-tight",
      headerSubtitle: "text-sm",
      socialButtonsBlockButton:
        "border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition",
      formButtonPrimary:
        "bg-blue-500 hover:bg-blue-600 text-white shadow-none normal-case text-sm font-medium transition",
      formFieldInput:
        "border border-zinc-300 dark:border-zinc-700 shadow-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500",
      footerActionLink: "text-blue-500 hover:text-blue-600 font-medium",
    },
  };
};

// Extra overrides for the full-page sign-in / sign-up: the form sits directly
// on the page, so Clerk's own card frame is removed (modals keep theirs)
export const authPageAppearance = {
  elements: {
    rootBox: "w-full",
    cardBox: "w-full shadow-none border-0 bg-transparent",
    card: "shadow-none border-0 bg-transparent px-0 py-2",
    footer: "bg-none bg-transparent",
  },
};
