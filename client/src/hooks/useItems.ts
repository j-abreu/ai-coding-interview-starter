import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import type { Item, ItemStatus } from "../types/item";

export function useItems() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setItems(await api.getItems());
  }, []);

  useEffect(() => {
    refresh()
      .catch((err) => setError(String(err.message ?? err)))
      .finally(() => setLoading(false));
  }, [refresh]);

  async function runMutation(action: () => Promise<unknown>) {
    try {
      await action();
      await refresh();
    } catch (err) {
      setError(String((err as Error).message ?? err));
    }
  }

  const createItem = (title: string, ownerId: string) =>
    runMutation(() => api.createItem({ title, ownerId }));

  const updateStatus = (id: string, status: ItemStatus) =>
    runMutation(() => api.updateItem(id, { status }));

  const deleteItem = (id: string) => runMutation(() => api.deleteItem(id));

  return { items, loading, error, createItem, updateStatus, deleteItem };
}
