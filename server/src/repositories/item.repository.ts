import { prisma } from "../lib/prisma";
import type { CreateItemInput, UpdateItemInput } from "../dto/item.dto";

const ownerSelect = { id: true, name: true, email: true } as const;

export const itemRepository = {
  findAll: () =>
    prisma.item.findMany({
      include: { owner: { select: ownerSelect } },
      orderBy: { createdAt: "desc" },
    }),

  findById: (id: string) =>
    prisma.item.findUnique({
      where: { id },
      include: { owner: { select: ownerSelect } },
    }),

  create: (data: CreateItemInput) => prisma.item.create({ data }),

  update: (id: string, data: UpdateItemInput) =>
    prisma.item.update({ where: { id }, data }),

  delete: (id: string) => prisma.item.delete({ where: { id } }),
};
