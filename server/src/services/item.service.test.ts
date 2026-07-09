import { Prisma } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotFoundError } from "../errors/AppError";
import { itemRepository } from "../repositories/item.repository";
import { itemService } from "./item.service";

vi.mock("../repositories/item.repository", () => ({
  itemRepository: {
    findAll: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

const notFoundPrismaError = () =>
  new Prisma.PrismaClientKnownRequestError("Record not found", {
    code: "P2025",
    clientVersion: "test",
  });

const fakeItem = {
  id: "item-1",
  title: "Write tests",
  status: "TODO" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  ownerId: "user-1",
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("itemService.getItem", () => {
  it("returns the item when the repository finds one", async () => {
    vi.mocked(itemRepository.findById).mockResolvedValue(fakeItem as never);

    await expect(itemService.getItem("item-1")).resolves.toEqual(fakeItem);
  });

  it("throws NotFoundError when the repository returns null", async () => {
    vi.mocked(itemRepository.findById).mockResolvedValue(null);

    await expect(itemService.getItem("missing")).rejects.toThrow(NotFoundError);
  });
});

describe("itemService.updateItem", () => {
  it("translates a Prisma P2025 error into NotFoundError", async () => {
    vi.mocked(itemRepository.update).mockRejectedValue(notFoundPrismaError());

    await expect(itemService.updateItem("missing", { status: "DONE" })).rejects.toThrow(
      NotFoundError,
    );
  });

  it("rethrows unrelated errors unchanged", async () => {
    const boom = new Error("connection lost");
    vi.mocked(itemRepository.update).mockRejectedValue(boom);

    await expect(itemService.updateItem("item-1", { status: "DONE" })).rejects.toThrow(boom);
  });
});

describe("itemService.listItems", () => {
  it("delegates directly to the repository", async () => {
    vi.mocked(itemRepository.findAll).mockResolvedValue([fakeItem] as never);

    await expect(itemService.listItems()).resolves.toEqual([fakeItem]);
    expect(itemRepository.findAll).toHaveBeenCalledOnce();
  });
});
