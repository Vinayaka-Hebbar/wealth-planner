import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell/AppShell";
import { auth } from "@/lib/auth";
import { hasFinancialData } from "@/lib/db/seed-demo-user";
import { UiStoreProvider } from "@/providers/UiStoreProvider";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const hasData = await hasFinancialData(session.user.id);
  if (!hasData) {
    redirect("/onboarding");
  }

  return (
    <UiStoreProvider>
      <AppShell user={session.user}>{children}</AppShell>
    </UiStoreProvider>
  );
}
