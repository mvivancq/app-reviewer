export function nowISO(): string {
  return new Date().toISOString();
}

export function parseISODate(value: string): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid ISO date: ${value}`);
  }
  return date;
}
