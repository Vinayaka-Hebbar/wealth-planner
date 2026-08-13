"use client";

import * as React from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { useCareerState } from "@/hooks/useCareerState";
import { useCareerStore } from "@/hooks/useCareerStore";
import { currentSalaryForEntry } from "@/lib/calculations/career";
import { formatMonthYear } from "@/lib/format/date";
import type { CareerEntry } from "@/types/finance";
import { CareerEntryFormSheet } from "./CareerEntryFormSheet";
import { CareerGrowthChart } from "./CareerGrowthChart";

const ALL_COMPANIES = "all";

interface CareerEntryRowProps {
  entry: CareerEntry;
  onEdit: (entry: CareerEntry) => void;
  onDelete: (id: string) => void;
}

function CareerEntryRow({ entry, onEdit, onDelete }: CareerEntryRowProps) {
  const handleEdit = React.useCallback(() => onEdit(entry), [entry, onEdit]);
  const handleDelete = React.useCallback(() => onDelete(entry.id), [entry.id, onDelete]);

  return (
    <TableRow>
      <TableCell className="font-medium">{entry.company}</TableCell>
      <TableCell className="text-muted-foreground">
        {formatMonthYear(entry.startDate)} – {entry.endDate ? formatMonthYear(entry.endDate) : "Present"}
      </TableCell>
      <TableCell className="text-right">
        <CurrencyText value={entry.startingMonthlySalary} compact />
      </TableCell>
      <TableCell className="text-right text-muted-foreground">
        {entry.revisions.length} raise{entry.revisions.length === 1 ? "" : "s"}
      </TableCell>
      <TableCell className="text-right font-semibold">
        <CurrencyText value={currentSalaryForEntry(entry)} compact />
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-end gap-1">
          <Button variant="ghost" size="icon-sm" onClick={handleEdit}>
            <Edit2 className="size-3.5" />
            <span className="sr-only">Edit</span>
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={handleDelete}>
            <Trash2 className="size-3.5 text-destructive" />
            <span className="sr-only">Delete</span>
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

export function CareerEntryList() {
  const store = useCareerStore();
  const careerEntries = useCareerState("careerEntries");

  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [editingEntry, setEditingEntry] = React.useState<CareerEntry | undefined>(undefined);
  const [companyFilter, setCompanyFilter] = React.useState<string>(ALL_COMPANIES);

  const handleAddClick = React.useCallback(() => {
    setEditingEntry(undefined);
    setSheetOpen(true);
  }, []);

  const handleEditClick = React.useCallback((entry: CareerEntry) => {
    setEditingEntry(entry);
    setSheetOpen(true);
  }, []);

  const handleDeleteClick = React.useCallback(
    (id: string) => {
      store.removeCareerEntry(id);
    },
    [store],
  );

  const handleCompanyFilterChange = React.useCallback((value: string | null) => {
    if (value) setCompanyFilter(value);
  }, []);

  const companies = React.useMemo(
    () => Array.from(new Set(careerEntries.map((entry) => entry.company))),
    [careerEntries],
  );

  const visibleEntries =
    companyFilter === ALL_COMPANIES ? careerEntries : careerEntries.filter((entry) => entry.company === companyFilter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold">Salary Growth</h1>
          <p className="text-sm text-muted-foreground">
            Track your salary history across employers and visualize how it has grown.
          </p>
        </div>
        <Button onClick={handleAddClick}>
          <Plus className="size-4 mr-1.5" />
          Add Entry
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base font-medium">Growth over time</CardTitle>
            <Select value={companyFilter} onValueChange={handleCompanyFilterChange}>
              <SelectTrigger className="h-8 w-44 text-xs">
                <SelectValue>{(value) => (value === ALL_COMPANIES ? "All companies" : value)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_COMPANIES}>All companies</SelectItem>
                {companies.map((company) => (
                  <SelectItem key={company} value={company}>
                    {company}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <CareerGrowthChart entries={careerEntries} companyFilter={companyFilter} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium">Employment history</CardTitle>
        </CardHeader>
        <CardContent>
          {visibleEntries.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
              No career entries added yet.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead className="text-right">Starting salary</TableHead>
                  <TableHead className="text-right">Raises</TableHead>
                  <TableHead className="text-right">Current / final salary</TableHead>
                  <TableHead className="w-0" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleEntries.map((entry) => (
                  <CareerEntryRow key={entry.id} entry={entry} onEdit={handleEditClick} onDelete={handleDeleteClick} />
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CareerEntryFormSheet entry={editingEntry} open={sheetOpen} onOpenChange={setSheetOpen} />
    </div>
  );
}
