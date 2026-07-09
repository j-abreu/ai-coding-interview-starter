import { z } from "zod";

export const itemStatusSchema = z.enum(["TODO", "IN_PROGRESS", "DONE"]);

export const createItemSchema = z.object({
  title: z.string().min(1).max(200),
  ownerId: z.string().uuid(),
  status: itemStatusSchema.optional(),
});

export const updateItemSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  status: itemStatusSchema.optional(),
});

export type CreateItemInput = z.infer<typeof createItemSchema>;
export type UpdateItemInput = z.infer<typeof updateItemSchema>;
