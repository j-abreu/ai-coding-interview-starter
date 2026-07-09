import type { Request, Response } from "express";
import { createUserSchema } from "../dto/user.dto";
import { userService } from "../services/user.service";

export const userController = {
  list: async (_req: Request, res: Response) => {
    res.json(await userService.listUsers());
  },

  create: async (req: Request, res: Response) => {
    const data = createUserSchema.parse(req.body);
    res.status(201).json(await userService.createUser(data));
  },
};
