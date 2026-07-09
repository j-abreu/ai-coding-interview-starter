import type { Item, ItemStatus } from "../types/item";
import { StatusSelect } from "./StatusSelect";

interface ItemRowProps {
  item: Item;
  onStatusChange: (id: string, status: ItemStatus) => void;
  onDelete: (id: string) => void;
}

export function ItemRow({ item, onStatusChange, onDelete }: ItemRowProps) {
  return (
    <li className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{item.title}</p>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">{item.owner.name}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <StatusSelect value={item.status} onChange={(status) => onStatusChange(item.id, status)} />
        <button
          onClick={() => onDelete(item.id)}
          className="text-xs text-neutral-400 hover:text-red-600"
          aria-label={`Delete ${item.title}`}
        >
          ✕
        </button>
      </div>
    </li>
  );
}
