"use client";

import * as React from "react";
import { AllocationPlanner } from "@/components/investments/AllocationPlanner";
import { ReturnSimulator } from "@/components/investments/ReturnSimulator";
import { ScenarioComparison } from "@/components/investments/ScenarioComparison";
import { StepUpSipPlanner } from "@/components/investments/StepUpSipPlanner";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type InvestmentsTab = "simulator" | "step-up" | "allocation" | "scenarios";

export default function InvestmentsPage() {
  const [tab, setTab] = React.useState<InvestmentsTab>("simulator");

  const handleTabChange = React.useCallback((value: unknown) => setTab(value as InvestmentsTab), []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Investments</h1>
        <p className="text-sm text-muted-foreground">
          Simulate returns, plan step-ups, allocate assets, and compare scenarios.
        </p>
      </div>

      {/* TabsContent's exit animation never resolves in this env; switch panels manually. */}
      <Tabs value={tab} onValueChange={handleTabChange}>
        <TabsList>
          <TabsTrigger value="simulator">Simulator</TabsTrigger>
          <TabsTrigger value="step-up">Step-Up SIP</TabsTrigger>
          <TabsTrigger value="allocation">Allocation</TabsTrigger>
          <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="pt-2">
        {tab === "simulator" && <ReturnSimulator />}
        {tab === "step-up" && <StepUpSipPlanner />}
        {tab === "allocation" && <AllocationPlanner />}
        {tab === "scenarios" && <ScenarioComparison />}
      </div>
    </div>
  );
}
