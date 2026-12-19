export function iconLayout(width, total) {
  const capacity = Math.max(1, Math.floor(width / 42));
  // Keep the qualified limit of 475 fragments on one row.
  const columns = Math.min(19, capacity, Math.max(1, total - 1));
  return { columns, visible: Math.min(columns, total) };
}
