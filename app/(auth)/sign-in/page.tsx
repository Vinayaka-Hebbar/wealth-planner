import { githubSignInEnabled, googleSignInEnabled } from "@/lib/auth-flags";
import { SignInForm } from "./sign-in-form";

export default async function SignInPage() {
  const isDev = process.env.NODE_ENV !== "production";

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <SignInForm
        googleSignInEnabled={googleSignInEnabled}
        githubSignInEnabled={githubSignInEnabled}
        isDev={isDev}
      />
    </div>
  );
}
