import { useEffect, useState } from "react";
import { api, type Item, type ItemStatus, type Owner } from "./lib/api";

const STATUS_STYLES: Record<ItemStatus, string> = {
  TODO: "bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
  IN_PROGRESS: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  DONE: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
};

function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [users, setUsers] = useState<Owner[]>([]);
  const [title, setTitle] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const [itemsRes, usersRes] = await Promise.all([api.getItems(), api.getUsers()]);
    setItems(itemsRes);
    setUsers(usersRes);
    if (!ownerId && usersRes[0]) setOwnerId(usersRes[0].id);
  }

  useEffect(() => {
    refresh()
      .catch((err) => setError(String(err.message ?? err)))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !ownerId) return;
    try {
      await api.createItem({ title: title.trim(), ownerId });
      setTitle("");
      await refresh();
    } catch (err) {
      setError(String((err as Error).message ?? err));
    }
  }

  async function handleStatusChange(id: string, status: ItemStatus) {
    await api.updateItem(id, { status });
    await refresh();
  }

  async function handleDelete(id: string) {
    await api.deleteItem(id);
    await refresh();
  }

  return (
    <div className="mx-auto min-h-screen max-w-2xl px-6 py-12">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Interview Starter</h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Postgres + Prisma + Express + React, wired end to end.
        </p>
      </header>

      {error && (
        <div className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleCreate} className="mb-8 flex gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New item title"
          className="flex-1 rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700 dark:bg-neutral-900"
        />
        <select
          value={ownerId}
          onChange={(e) => setOwnerId(e.target.value)}
          className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
        >
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          Add
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-neutral-500">Loading…</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-neutral-500">No items yet — add one above.</p>
      ) : (
        <ul className="divide-y divide-neutral-200 rounded-md border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.title}</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {item.owner.name}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <select
                  value={item.status}
                  onChange={(e) => handleStatusChange(item.id, e.target.value as ItemStatus)}
                  className={`rounded-full border-0 px-2 py-1 text-xs font-medium ${STATUS_STYLES[item.status]}`}
                >
                  <option value="TODO">TODO</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="DONE">DONE</option>
                </select>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="text-xs text-neutral-400 hover:text-red-600"
                  aria-label={`Delete ${item.title}`}
                >
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
