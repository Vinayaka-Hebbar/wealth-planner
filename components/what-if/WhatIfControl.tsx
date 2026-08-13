"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

interface WhatIfControlProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  disabled?: boolean;
  hint?: string;
}

export function WhatIfControl({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix,
  disabled = false,
  hint,
}: WhatIfControlProps) {
  const handleInputChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => onChange(Number(event.target.value)),
    [onChange],
  );

  const handleSliderChange = React.useCallback(
    (v: number | readonly number[]) => onChange(Array.isArray(v) ? v[0] : v),
    [onChange],
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        <div className="flex items-center gap-1">
          <Input
            id={id}
            type="number"
            value={value}
            onChange={handleInputChange}
            disabled={disabled}
            className="h-7 w-24 text-right"
          />
          {suffix && <span className="text-xs text-muted-foreground">{suffix}</span>}
        </div>
      </div>
      <Slider value={[value]} onValueChange={handleSliderChange} min={min} max={max} step={step} disabled={disabled} />
      {disabled && hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
