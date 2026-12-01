import { AuthLayout } from "@/components/auth/auth-layout";
import { SignInForm } from "@/components/auth/sign-in-form";

export default function CreateAccountPage() {
  return <AuthLayout><SignInForm mode="create-account" /></AuthLayout>;
}
