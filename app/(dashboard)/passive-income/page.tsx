import { PassiveIncomePlanner } from "@/components/passive-income/PassiveIncomePlanner";

export default function PassiveIncomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Passive Income</h1>
        <p className="text-sm text-muted-foreground">Plan monthly income once you reach a target corpus.</p>
      </div>
      <PassiveIncomePlanner />
    </div>
  );
}
