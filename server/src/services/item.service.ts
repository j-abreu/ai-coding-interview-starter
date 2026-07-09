import { Prisma } from "@prisma/client";
import { NotFoundError } from "../errors/AppError";
import { itemRepository } from "../repositories/item.repository";
import type { CreateItemInput, UpdateItemInput } from "../dto/item.dto";

export const itemService = {
  listItems: () => itemRepository.findAll(),

  getItem: async (id: string) => {
    const item = await itemRepository.findById(id);
    if (!item) throw new NotFoundError("Item not found");
    return item;
  },

  createItem: (data: CreateItemInput) => itemRepository.create(data),

  updateItem: async (id: string, data: UpdateItemInput) => {
    try {
      return await itemRepository.update(id, data);
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
        throw new NotFoundError("Item not found");
      }
      throw err;
    }
  },

  deleteItem: async (id: string) => {
    try {
      await itemRepository.delete(id);
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
        throw new NotFoundError("Item not found");
      }
      throw err;
    }
  },
};
