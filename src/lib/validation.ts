export function isValidProjectSlug(value: string): boolean {
  return /^[a-z0-9-]{2,70}$/.test(value);
}

export function isValidEditionSize(value: number): boolean {
  return Number.isInteger(value) && value > 0 && value <= 100000;
}
