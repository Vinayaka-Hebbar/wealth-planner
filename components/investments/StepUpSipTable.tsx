import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { sipAtYear } from "@/lib/calculations/compound";

interface StepUpSipTableProps {
  monthlySip: number;
  annualStepUpPct: number;
  years: number;
}

export function StepUpSipTable({ monthlySip, annualStepUpPct, years }: StepUpSipTableProps) {
  const rows = Array.from({ length: years }, (_, i) => i + 1);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Year</TableHead>
          <TableHead>Monthly SIP</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((year) => (
          <TableRow key={year}>
            <TableCell>Year {year}</TableCell>
            <TableCell>
              <CurrencyText value={sipAtYear(monthlySip, annualStepUpPct, year)} compact />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
