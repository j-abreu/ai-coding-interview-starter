import type { ItemStatus } from "../types/item";

const STATUS_STYLES: Record<ItemStatus, string> = {
  TODO: "bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
  IN_PROGRESS: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  DONE: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
};

interface StatusSelectProps {
  value: ItemStatus;
  onChange: (status: ItemStatus) => void;
}

export function StatusSelect({ value, onChange }: StatusSelectProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as ItemStatus)}
      className={`rounded-full border-0 px-2 py-1 text-xs font-medium ${STATUS_STYLES[value]}`}
    >
      <option value="TODO">TODO</option>
      <option value="IN_PROGRESS">IN_PROGRESS</option>
      <option value="DONE">DONE</option>
    </select>
  );
}
