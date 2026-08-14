"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { formatPercent } from "@/lib/format/currency";
import { useProjectionState } from "@/hooks/useProjectionState";

export function ProjectionTable() {
  const series = useProjectionState("series");

  return (
    <div className="max-h-[32rem] overflow-y-auto">
      <Table>
        <TableHeader className="sticky top-0 bg-card">
          <TableRow>
            <TableHead>Month</TableHead>
            <TableHead>Starting balance</TableHead>
            <TableHead>SIP contribution</TableHead>
            <TableHead>Monthly savings</TableHead>
            <TableHead>Investment return</TableHead>
            <TableHead>PF contribution</TableHead>
            <TableHead>PF interest</TableHead>
            <TableHead>Ending balance</TableHead>
            <TableHead>Target %</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {series.map((row) => (
            <TableRow key={row.month}>
              <TableCell>{row.month}</TableCell>
              <TableCell>
                <CurrencyText value={row.startingBalance} compact />
              </TableCell>
              <TableCell>
                <CurrencyText value={row.sipContribution} compact />
              </TableCell>
              <TableCell>
                <CurrencyText value={row.savingsContribution} compact />
              </TableCell>
              <TableCell>
                <CurrencyText value={row.investedReturn} compact />
              </TableCell>
              <TableCell>
                <CurrencyText value={row.pfContribution} compact />
              </TableCell>
              <TableCell>
                <CurrencyText value={row.pfInterest} compact />
              </TableCell>
              <TableCell>
                <CurrencyText value={row.endingBalance} compact />
              </TableCell>
              <TableCell>{formatPercent(row.targetCompletionPct)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
