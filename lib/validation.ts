export function isRequired(value: string): string | undefined {
  return value.trim().length === 0 ? "This field is required." : undefined;
}

export function isNonNegativeNumber(value: number): string | undefined {
  if (Number.isNaN(value)) return "Enter a valid number.";
  return value < 0 ? "Value cannot be negative." : undefined;
}

export function isPercent(value: number): string | undefined {
  if (Number.isNaN(value)) return "Enter a valid number.";
  if (value < 0 || value > 100) return "Enter a value between 0 and 100.";
  return undefined;
}

export function isPositiveNumber(value: number): string | undefined {
  if (Number.isNaN(value)) return "Enter a valid number.";
  return value <= 0 ? "Value must be greater than 0." : undefined;
}
