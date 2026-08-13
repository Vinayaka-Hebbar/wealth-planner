"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ContributionCalendar } from "@/components/planning/ContributionCalendar";
import { MilestoneTimeline } from "@/components/planning/MilestoneTimeline";
import { ProjectionChart } from "@/components/planning/ProjectionChart";
import { ProjectionTable } from "@/components/planning/ProjectionTable";
import { ProjectionViewToggle } from "@/components/planning/ProjectionViewToggle";
import { useProjectionState } from "@/hooks/useProjectionState";

export default function ProjectionsPage() {
  const viewMode = useProjectionState("viewMode");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Projections</h1>
        <p className="text-sm text-muted-foreground">Month-by-month projection, milestones, and contributions.</p>
      </div>

      <Card>
        <CardHeader>
          <ProjectionViewToggle />
        </CardHeader>
        <CardContent>{viewMode === "chart" ? <ProjectionChart /> : <ProjectionTable />}</CardContent>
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
          <CardTitle>Contribution Calendar</CardTitle>
        </CardHeader>
        <CardContent>
          <ContributionCalendar />
        </CardContent>
      </Card>
    </div>
  );
}
