export const specialtyLabel = (list: { value: string; label: string }[], value: string) =>
  list.find((s) => s.value === value)?.label ?? value.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
