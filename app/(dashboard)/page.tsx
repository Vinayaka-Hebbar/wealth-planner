import { AccountBalancesList } from "@/components/accounts/AccountBalancesList";
import { NetWorthCard } from "@/components/dashboard/NetWorthCard";
import { OverviewStats } from "@/components/dashboard/OverviewStats";
import { GoalCard } from "@/components/goals/GoalCard";
import { GoalProgressChart } from "@/components/goals/GoalProgressChart";
import { InsightsList } from "@/components/insights/InsightsList";
import { MilestoneTimeline } from "@/components/planning/MilestoneTimeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Overview</h1>
        <p className="text-sm text-muted-foreground">
          Where you are, where you&apos;re headed, and what to change.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <NetWorthCard />
        <GoalCard />
      </div>

      <OverviewStats />

      <Card>
        <CardHeader>
          <CardTitle>Wealth Growth Projection</CardTitle>
        </CardHeader>
        <CardContent>
          <GoalProgressChart />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account Balances</CardTitle>
        </CardHeader>
        <CardContent>
          <AccountBalancesList />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Milestones</CardTitle>
        </CardHeader>
        <CardContent>
          <MilestoneTimeline />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <InsightsList />
        </CardContent>
      </Card>
    </div>
  );
}
