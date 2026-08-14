import { Disclaimer } from "@/components/app-shell/Disclaimer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataManagement } from "@/components/settings/DataManagement";
import { GoalSettings } from "@/components/settings/GoalSettings";
import { OnboardedSettingsDialog } from "@/components/settings/OnboardedSettingsDialog";
import { ThemeToggle } from "@/components/settings/ThemeToggle";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your onboarded baseline settings, goals, appearance, and data backup.</p>
      </div>

      <Card>
        <CardHeader>
          <CardDescription>Onboarded Baseline</CardDescription>
          <CardTitle className="text-base font-medium">Financial Baseline Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <OnboardedSettingsDialog />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Appearance</CardDescription>
          <CardTitle className="text-base font-medium">Theme</CardTitle>
        </CardHeader>
        <CardContent>
          <ThemeToggle />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Goal</CardDescription>
          <CardTitle className="text-base font-medium">Target & duration</CardTitle>
        </CardHeader>
        <CardContent>
          <GoalSettings />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Data</CardDescription>
          <CardTitle className="text-base font-medium">Manage your data</CardTitle>
        </CardHeader>
        <CardContent>
          <DataManagement />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium">Disclaimer</CardTitle>
        </CardHeader>
        <CardContent>
          <Disclaimer />
        </CardContent>
      </Card>
    </div>
  );
}
