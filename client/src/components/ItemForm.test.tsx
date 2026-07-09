import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ItemForm } from "./ItemForm";
import type { Owner } from "../types/item";

const users: Owner[] = [
  { id: "user-1", name: "Ada Lovelace", email: "ada@example.com" },
  { id: "user-2", name: "Alan Turing", email: "alan@example.com" },
];

describe("ItemForm", () => {
  it("calls onCreate with the typed title and selected owner", () => {
    const onCreate = vi.fn();
    render(<ItemForm users={users} onCreate={onCreate} />);

    fireEvent.change(screen.getByPlaceholderText("New item title"), {
      target: { value: "Ship the demo" },
    });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "user-2" } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(onCreate).toHaveBeenCalledWith("Ship the demo", "user-2");
  });

  it("does not call onCreate when the title is empty", () => {
    const onCreate = vi.fn();
    render(<ItemForm users={users} onCreate={onCreate} />);

    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(onCreate).not.toHaveBeenCalled();
  });

  it("clears the title input after a successful submit", () => {
    const onCreate = vi.fn();
    render(<ItemForm users={users} onCreate={onCreate} />);

    const input = screen.getByPlaceholderText("New item title") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "Ship the demo" } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(input.value).toBe("");
  });
});
