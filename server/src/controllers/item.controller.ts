import type { Request, Response } from "express";
import { createItemSchema, updateItemSchema } from "../dto/item.dto";
import { itemService } from "../services/item.service";

export const itemController = {
  list: async (_req: Request, res: Response) => {
    res.json(await itemService.listItems());
  },

  get: async (req: Request, res: Response) => {
    res.json(await itemService.getItem(req.params.id));
  },

  create: async (req: Request, res: Response) => {
    const data = createItemSchema.parse(req.body);
    res.status(201).json(await itemService.createItem(data));
  },

  update: async (req: Request, res: Response) => {
    const data = updateItemSchema.parse(req.body);
    res.json(await itemService.updateItem(req.params.id, data));
  },

  remove: async (req: Request, res: Response) => {
    await itemService.deleteItem(req.params.id);
    res.status(204).send();
  },
};
