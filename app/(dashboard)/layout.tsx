import { AppShell } from "@/components/app-shell/AppShell";
import { UiStoreProvider } from "@/providers/UiStoreProvider";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <UiStoreProvider>
      <AppShell>{children}</AppShell>
    </UiStoreProvider>
  );
}
