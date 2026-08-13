import { GoalCard } from "@/components/goals/GoalCard";
import { GoalProgressChart } from "@/components/goals/GoalProgressChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function GoalsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Goals</h1>
        <p className="text-sm text-muted-foreground">Track progress toward your primary wealth goal.</p>
      </div>

      <GoalCard />

      <Card>
        <CardHeader>
          <CardTitle>Goal Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <GoalProgressChart />
        </CardContent>
      </Card>
    </div>
  );
}
