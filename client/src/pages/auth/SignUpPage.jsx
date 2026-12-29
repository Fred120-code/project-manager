import { SignUp } from "@clerk/react";
import AuthLayout from "./AuthLayout";
import { authPageAppearance } from "../../configs/clerk";

const SignUpPage = () => (
  <AuthLayout
    title="Organisez le travail de votre équipe."
    subtitle="Créez votre compte, puis votre premier workspace en quelques secondes."
  >
    <SignUp
      routing="path"
      path="/sign-up"
      signInUrl="/sign-in"
      fallbackRedirectUrl="/onboarding"
      appearance={authPageAppearance}
    />
  </AuthLayout>
);

export default SignUpPage;
