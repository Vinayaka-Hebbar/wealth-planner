import { Disclaimer } from "@/components/app-shell/Disclaimer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataManagement } from "@/components/settings/DataManagement";
import { GoalSettings } from "@/components/settings/GoalSettings";
import { PfSettings } from "@/components/settings/PfSettings";
import { ThemeToggle } from "@/components/settings/ThemeToggle";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">Appearance, PF assumptions, and data management.</p>
      </div>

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
          <CardDescription>Assumptions</CardDescription>
          <CardTitle className="text-base font-medium">PF settings</CardTitle>
        </CardHeader>
        <CardContent>
          <PfSettings />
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
