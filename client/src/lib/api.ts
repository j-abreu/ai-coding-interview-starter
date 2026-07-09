import type { Item, ItemStatus, Owner } from "../types/item";

const BASE_URL = "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ? JSON.stringify(body.error) : `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  getItems: () => request<Item[]>("/items"),
  createItem: (data: { title: string; ownerId: string; status?: ItemStatus }) =>
    request<Item>("/items", { method: "POST", body: JSON.stringify(data) }),
  updateItem: (id: string, data: { title?: string; status?: ItemStatus }) =>
    request<Item>(`/items/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteItem: (id: string) => request<void>(`/items/${id}`, { method: "DELETE" }),
  getUsers: () => request<Owner[]>("/users"),
};
