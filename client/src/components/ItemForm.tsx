import { useState } from "react";
import type { Owner } from "../types/item";

interface ItemFormProps {
  users: Owner[];
  onCreate: (title: string, ownerId: string) => void;
}

export function ItemForm({ users, onCreate }: ItemFormProps) {
  const [title, setTitle] = useState("");
  const [ownerId, setOwnerId] = useState(users[0]?.id ?? "");

  const effectiveOwnerId = ownerId || users[0]?.id || "";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !effectiveOwnerId) return;
    onCreate(title.trim(), effectiveOwnerId);
    setTitle("");
  }

  return (
    <form onSubmit={handleSubmit} className="mb-8 flex gap-2">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="New item title"
        className="flex-1 rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700 dark:bg-neutral-900"
      />
      <select
        value={effectiveOwnerId}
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
  );
}
