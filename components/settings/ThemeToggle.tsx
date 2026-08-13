"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Laptop, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useIsMounted } from "@/hooks/useIsMounted";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Laptop },
] as const;

export function ThemeToggle() {
  const isMounted = useIsMounted();
  const { theme, setTheme } = useTheme();

  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      setTheme(event.currentTarget.dataset.value as string);
    },
    [setTheme],
  );

  const activeTheme = isMounted ? theme : undefined;

  return (
    <div className="inline-flex gap-1 rounded-lg bg-muted p-1">
      {OPTIONS.map((option) => (
        <Button
          key={option.value}
          type="button"
          size="sm"
          variant="ghost"
          data-value={option.value}
          onClick={handleClick}
          className={cn("h-7 px-2.5 text-xs", activeTheme === option.value && "bg-background text-foreground shadow-sm")}
        >
          <option.icon className="size-3.5" />
          {option.label}
        </Button>
      ))}
    </div>
  );
}
