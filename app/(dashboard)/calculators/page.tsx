"use client";

import * as React from "react";
import { EmergencyFundCard } from "@/components/planning/EmergencyFundCard";
import { RequiredSipCalculator } from "@/components/calculators/RequiredSipCalculator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type CalculatorsTab = "required-sip" | "emergency-fund";

export default function CalculatorsPage() {
  const [tab, setTab] = React.useState<CalculatorsTab>("required-sip");

  const handleTabChange = React.useCallback((value: unknown) => setTab(value as CalculatorsTab), []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Calculators</h1>
        <p className="text-sm text-muted-foreground">Required SIP and emergency fund planning.</p>
      </div>

      {/* TabsContent's exit animation never resolves in this env; switch panels manually. */}
      <Tabs value={tab} onValueChange={handleTabChange}>
        <TabsList>
          <TabsTrigger value="required-sip">Required SIP</TabsTrigger>
          <TabsTrigger value="emergency-fund">Emergency Fund</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="pt-2">
        {tab === "required-sip" && <RequiredSipCalculator />}
        {tab === "emergency-fund" && <EmergencyFundCard />}
      </div>
    </div>
  );
}
