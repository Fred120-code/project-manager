import { ClerkProvider } from "@clerk/react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { clerkLocalization, getClerkAppearance } from "../configs/clerk";

// Clerk follows the app theme and navigates with React Router
const ClerkWithAppTheme = ({ children }) => {
  const navigate = useNavigate();
  const { theme } = useSelector((state) => state.theme);

  return (
    <ClerkProvider
      appearance={getClerkAppearance(theme)}
      localization={clerkLocalization}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/"
      signUpFallbackRedirectUrl="/onboarding"
      afterSignOutUrl="/"
      taskUrls={{ "choose-organization": "/onboarding" }}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
    >
      {children}
    </ClerkProvider>
  );
};

export default ClerkWithAppTheme;
