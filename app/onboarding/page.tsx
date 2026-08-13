import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { OnboardingHeader } from "@/components/onboarding/OnboardingHeader";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { auth } from "@/lib/auth";
import { hasFinancialData } from "@/lib/db/seed-demo-user";

export default async function OnboardingPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const hasData = await hasFinancialData(session.user.id);
  if (hasData) {
    redirect("/");
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4 pt-16">
      <OnboardingHeader user={session.user} />
      <OnboardingWizard />
    </div>
  );
}
