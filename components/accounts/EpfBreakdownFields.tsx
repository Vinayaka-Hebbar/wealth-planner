import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNumberInputChange } from "@/hooks/useNumberInputChange";
import type { EpfDetails } from "@/types/finance";

interface EpfBreakdownFieldsProps {
  value: EpfDetails;
  onChange: (value: EpfDetails) => void;
}

export function EpfBreakdownFields({ value, onChange }: EpfBreakdownFieldsProps) {
  const set = <K extends keyof EpfDetails>(key: K, v: EpfDetails[K]) => onChange({ ...value, [key]: v });

  const handleEmployeeBalanceChange = useNumberInputChange((v) => set("employeeBalance", v));
  const handleEmployerBalanceChange = useNumberInputChange((v) => set("employerBalance", v));
  const handleEmployeeMonthlyChange = useNumberInputChange((v) => set("monthlyEmployeeContribution", v));
  const handleEmployerMonthlyChange = useNumberInputChange((v) => set("monthlyEmployerContribution", v));
  const handleEpsChange = useNumberInputChange((v) => set("monthlyEpsContribution", v));
  const handleRateChange = useNumberInputChange((v) => set("pfAnnualRate", v));

  return (
    <div className="grid grid-cols-2 gap-3 rounded-lg border p-3">
      <div className="space-y-1">
        <Label htmlFor="epf-employee-balance">Employee share</Label>
        <Input
          id="epf-employee-balance"
          type="number"
          value={value.employeeBalance}
          onChange={handleEmployeeBalanceChange}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="epf-employer-balance">Employer share</Label>
        <Input
          id="epf-employer-balance"
          type="number"
          value={value.employerBalance}
          onChange={handleEmployerBalanceChange}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="epf-employee-monthly">Monthly employee contribution</Label>
        <Input
          id="epf-employee-monthly"
          type="number"
          value={value.monthlyEmployeeContribution}
          onChange={handleEmployeeMonthlyChange}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="epf-employer-monthly">Monthly employer contribution</Label>
        <Input
          id="epf-employer-monthly"
          type="number"
          value={value.monthlyEmployerContribution}
          onChange={handleEmployerMonthlyChange}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="epf-eps">EPS contribution</Label>
        <Input id="epf-eps" type="number" value={value.monthlyEpsContribution} onChange={handleEpsChange} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="epf-rate">PF interest rate (%)</Label>
        <Input id="epf-rate" type="number" step="0.05" value={value.pfAnnualRate} onChange={handleRateChange} />
      </div>
    </div>
  );
}
