"use client";

import * as React from "react";
import { useController, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCareerStore } from "@/hooks/useCareerStore";
import type { CareerEntry } from "@/types/finance";

const revisionSchema = z.object({
  date: z.string().min(1, "Date is required"),
  monthlySalary: z.coerce.number().min(1, "Salary must be greater than 0"),
});

const careerEntrySchema = z
  .object({
    company: z.string().min(1, "Company name is required"),
    startDate: z.string().min(1, "Start date is required"),
    isOngoing: z.boolean(),
    endDate: z.string().optional(),
    startingMonthlySalary: z.coerce.number().min(1, "Starting salary must be greater than 0"),
    revisions: z.array(revisionSchema),
  })
  .refine((data) => data.isOngoing || (data.endDate && data.endDate >= data.startDate), {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  });

type CareerEntryFormValues = z.infer<typeof careerEntrySchema>;

interface CareerEntryFormSheetProps {
  entry?: CareerEntry;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CareerEntryFormSheet({ entry, open, onOpenChange }: CareerEntryFormSheetProps) {
  const isEdit = Boolean(entry);
  const handleDone = React.useCallback(() => onOpenChange(false), [onOpenChange]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{isEdit ? "Edit career entry" : "Add career entry"}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Update this employment period's details."
              : "Add an employer, start date, and each year's appraisal."}
          </SheetDescription>
        </SheetHeader>
        {open && <CareerEntryFormFields key={entry?.id ?? "new"} entry={entry} onDone={handleDone} />}
      </SheetContent>
    </Sheet>
  );
}

interface CareerEntryFormFieldsProps {
  entry?: CareerEntry;
  onDone: () => void;
}

function CareerEntryFormFields({ entry, onDone }: CareerEntryFormFieldsProps) {
  const store = useCareerStore();
  const isEdit = Boolean(entry);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(careerEntrySchema),
    defaultValues: {
      company: entry?.company ?? "",
      startDate: entry?.startDate ?? new Date().toISOString().slice(0, 10),
      isOngoing: !entry?.endDate,
      endDate: entry?.endDate ?? "",
      startingMonthlySalary: entry?.startingMonthlySalary ?? 0,
      revisions: entry?.revisions ?? [],
    },
  });

  const isOngoing = useWatch({ control, name: "isOngoing" });
  const { field: isOngoingField } = useController({ name: "isOngoing", control });
  const { fields, append, remove } = useFieldArray({ control, name: "revisions" });

  const handleAddRevision = React.useCallback(() => {
    append({ date: "", monthlySalary: 0 });
  }, [append]);

  const handleRemoveRevision = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const index = Number(event.currentTarget.dataset.index);
      remove(index);
    },
    [remove],
  );

  const onSubmit = React.useCallback(
    (data: CareerEntryFormValues) => {
      const now = new Date().toISOString();
      const payload: CareerEntry = {
        id: entry?.id ?? crypto.randomUUID(),
        company: data.company.trim(),
        startDate: data.startDate,
        endDate: data.isOngoing ? undefined : data.endDate,
        startingMonthlySalary: data.startingMonthlySalary,
        revisions: data.revisions,
        createdAt: entry?.createdAt ?? now,
        updatedAt: now,
      };

      if (isEdit) {
        store.updateCareerEntry(payload.id, payload);
      } else {
        store.addCareerEntry(payload);
      }
      onDone();
    },
    [entry, isEdit, store, onDone],
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 px-4 pb-6">
      <div className="space-y-1">
        <Label htmlFor="career-company">Company *</Label>
        <Input id="career-company" placeholder="e.g. Acme Corp" {...register("company")} />
        {errors.company && <p className="text-xs text-destructive">{errors.company.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label htmlFor="career-start">Start date *</Label>
          <Input id="career-start" type="date" {...register("startDate")} />
          {errors.startDate && <p className="text-xs text-destructive">{errors.startDate.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="career-end">End date</Label>
          <Input id="career-end" type="date" disabled={isOngoing} {...register("endDate")} />
          {errors.endDate && <p className="text-xs text-destructive">{errors.endDate.message}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Checkbox id="career-ongoing" checked={isOngoingField.value} onCheckedChange={isOngoingField.onChange} />
        <Label htmlFor="career-ongoing" className="font-normal">
          Currently working here
        </Label>
      </div>

      <div className="space-y-1">
        <Label htmlFor="career-salary">Starting monthly salary (₹) *</Label>
        <Input id="career-salary" type="number" placeholder="e.g. 60000" {...register("startingMonthlySalary")} />
        {errors.startingMonthlySalary && (
          <p className="text-xs text-destructive">{errors.startingMonthlySalary.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Appraisals / raises</Label>
          <Button type="button" variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={handleAddRevision}>
            <Plus className="size-3.5 mr-1" />
            Add
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Add each raise&apos;s effective date and new monthly salary — no need for a flat growth rate.
        </p>
        {fields.length === 0 && (
          <p className="text-xs text-muted-foreground italic">No raises added — salary stays flat at the starting amount.</p>
        )}
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-end gap-2">
            <div className="flex-1 space-y-1">
              <Label htmlFor={`career-revision-date-${index}`} className="text-xs font-normal">
                Effective date
              </Label>
              <Input id={`career-revision-date-${index}`} type="date" {...register(`revisions.${index}.date`)} />
              {errors.revisions?.[index]?.date && (
                <p className="text-xs text-destructive">{errors.revisions[index]?.date?.message}</p>
              )}
            </div>
            <div className="flex-1 space-y-1">
              <Label htmlFor={`career-revision-salary-${index}`} className="text-xs font-normal">
                New monthly salary (₹)
              </Label>
              <Input
                id={`career-revision-salary-${index}`}
                type="number"
                {...register(`revisions.${index}.monthlySalary`)}
              />
              {errors.revisions?.[index]?.monthlySalary && (
                <p className="text-xs text-destructive">{errors.revisions[index]?.monthlySalary?.message}</p>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              data-index={index}
              onClick={handleRemoveRevision}
              className="mb-0.5"
            >
              <Trash2 className="size-3.5 text-destructive" />
              <span className="sr-only">Remove</span>
            </Button>
          </div>
        ))}
      </div>

      <SheetFooter className="px-0 pt-2">
        <Button type="submit">{isEdit ? "Save changes" : "Add entry"}</Button>
      </SheetFooter>
    </form>
  );
}
