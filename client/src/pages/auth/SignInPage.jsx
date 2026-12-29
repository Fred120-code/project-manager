import { SignIn } from "@clerk/react";
import AuthLayout from "./AuthLayout";
import { authPageAppearance } from "../../configs/clerk";

const SignInPage = () => (
  <AuthLayout
    title="Content de vous revoir."
    subtitle="Reprenez là où votre équipe s'est arrêtée : vos projets et vos tâches vous attendent."
  >
    <SignIn
      routing="path"
      path="/sign-in"
      signUpUrl="/sign-up"
      fallbackRedirectUrl="/"
      appearance={authPageAppearance}
    />
  </AuthLayout>
);

export default SignInPage;
