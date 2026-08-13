import { DISCLAIMER_TEXT } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Disclaimer({ className }: { className?: string }) {
  return <p className={cn("text-xs leading-relaxed text-muted-foreground", className)}>{DISCLAIMER_TEXT}</p>;
}
