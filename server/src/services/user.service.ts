import { Prisma } from "@prisma/client";
import { ConflictError } from "../errors/AppError";
import { userRepository } from "../repositories/user.repository";
import type { CreateUserInput } from "../dto/user.dto";

export const userService = {
  listUsers: () => userRepository.findAll(),

  createUser: async (data: CreateUserInput) => {
    try {
      return await userRepository.create(data);
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        throw new ConflictError("Email already in use");
      }
      throw err;
    }
  },
};
