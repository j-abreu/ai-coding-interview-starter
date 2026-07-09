import type { Item, ItemStatus } from "../types/item";
import { ItemRow } from "./ItemRow";

interface ItemListProps {
  items: Item[];
  loading: boolean;
  onStatusChange: (id: string, status: ItemStatus) => void;
  onDelete: (id: string) => void;
}

export function ItemList({ items, loading, onStatusChange, onDelete }: ItemListProps) {
  if (loading) {
    return <p className="text-sm text-neutral-500">Loading…</p>;
  }

  if (items.length === 0) {
    return <p className="text-sm text-neutral-500">No items yet — add one above.</p>;
  }

  return (
    <ul className="divide-y divide-neutral-200 rounded-md border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
      {items.map((item) => (
        <ItemRow key={item.id} item={item} onStatusChange={onStatusChange} onDelete={onDelete} />
      ))}
    </ul>
  );
}
