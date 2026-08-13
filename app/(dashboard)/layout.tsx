import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell/AppShell";
import { auth } from "@/lib/auth";
import { getAccounts } from "@/lib/db/accounts.actions";
import { getCareerEntries } from "@/lib/db/career.actions";
import { getGoals } from "@/lib/db/goals.actions";
import { getIncomeSources } from "@/lib/db/income-sources.actions";
import { getLiabilities } from "@/lib/db/liabilities.actions";
import { hasFinancialData } from "@/lib/db/seed-demo-user";
import { getSettings } from "@/lib/db/settings.actions";
import { AppStoreProvider } from "@/providers/AppStoreProvider";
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

  const [accounts, goals, settings, liabilities, incomeSources, careerEntries] = await Promise.all([
    getAccounts(),
    getGoals(),
    getSettings(),
    getLiabilities(),
    getIncomeSources(),
    getCareerEntries(),
  ]);

  const initialData = {
    accounts,
    goals,
    settings,
    liabilities,
    incomeSources,
    careerEntries,
  };

  return (
    <UiStoreProvider>
      <AppStoreProvider initialData={initialData}>
        <AppShell user={session.user}>{children}</AppShell>
      </AppStoreProvider>
    </UiStoreProvider>
  );
}
