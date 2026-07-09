import { prisma } from "../lib/prisma";
import type { CreateUserInput } from "../dto/user.dto";

export const userRepository = {
  findAll: () => prisma.user.findMany({ orderBy: { createdAt: "asc" } }),

  create: (data: CreateUserInput) => prisma.user.create({ data }),
};
