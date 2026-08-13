import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { cn } from "@/lib/utils";

interface ScenarioCardProps {
  label: string;
  rate: number;
  corpus: number;
  warning?: boolean;
  className?: string;
}

export function ScenarioCard({ label, rate, corpus, warning, className }: ScenarioCardProps) {
  return (
    <Card className={cn(warning && "ring-1 ring-destructive/40", className)}>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-sm font-medium text-muted-foreground">{rate}% assumed return</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="font-heading text-xl font-semibold">
          <CurrencyText value={corpus} />
        </p>
        {warning && (
          <p className="mt-2 text-xs text-destructive">
            Not a dependable return to plan a fixed-duration goal around.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
