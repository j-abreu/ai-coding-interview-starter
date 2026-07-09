import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../lib/api";
import type { Item } from "../types/item";
import { useItems } from "./useItems";

vi.mock("../lib/api", () => ({
  api: {
    getItems: vi.fn(),
    createItem: vi.fn(),
    updateItem: vi.fn(),
    deleteItem: vi.fn(),
  },
}));

const fakeItem: Item = {
  id: "item-1",
  title: "Write tests",
  status: "TODO",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ownerId: "user-1",
  owner: { id: "user-1", name: "Ada Lovelace", email: "ada@example.com" },
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useItems", () => {
  it("loads items on mount", async () => {
    vi.mocked(api.getItems).mockResolvedValue([fakeItem]);

    const { result } = renderHook(() => useItems());

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.items).toEqual([fakeItem]);
    expect(result.current.error).toBeNull();
  });

  it("refreshes the list after creating an item", async () => {
    vi.mocked(api.getItems).mockResolvedValueOnce([]).mockResolvedValueOnce([fakeItem]);
    vi.mocked(api.createItem).mockResolvedValue(fakeItem);

    const { result } = renderHook(() => useItems());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(() => result.current.createItem("Write tests", "user-1"));

    expect(api.createItem).toHaveBeenCalledWith({ title: "Write tests", ownerId: "user-1" });
    expect(result.current.items).toEqual([fakeItem]);
  });

  it("surfaces an error message when a mutation fails", async () => {
    vi.mocked(api.getItems).mockResolvedValue([]);
    vi.mocked(api.deleteItem).mockRejectedValue(new Error("not found"));

    const { result } = renderHook(() => useItems());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(() => result.current.deleteItem("missing"));

    expect(result.current.error).toBe("not found");
  });
});
