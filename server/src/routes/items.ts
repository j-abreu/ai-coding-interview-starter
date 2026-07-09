import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";

export const itemsRouter = Router();

const createItemSchema = z.object({
  title: z.string().min(1).max(200),
  ownerId: z.string().uuid(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).optional(),
});

const updateItemSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).optional(),
});

itemsRouter.get("/", async (_req, res) => {
  const items = await prisma.item.findMany({
    include: { owner: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(items);
});

itemsRouter.get("/:id", async (req, res) => {
  const item = await prisma.item.findUnique({
    where: { id: req.params.id },
    include: { owner: { select: { id: true, name: true, email: true } } },
  });
  if (!item) return res.status(404).json({ error: "Item not found" });
  res.json(item);
});

itemsRouter.post("/", async (req, res) => {
  const parsed = createItemSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const item = await prisma.item.create({ data: parsed.data });
  res.status(201).json(item);
});

itemsRouter.patch("/:id", async (req, res) => {
  const parsed = updateItemSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  try {
    const item = await prisma.item.update({
      where: { id: req.params.id },
      data: parsed.data,
    });
    res.json(item);
  } catch {
    res.status(404).json({ error: "Item not found" });
  }
});

itemsRouter.delete("/:id", async (req, res) => {
  try {
    await prisma.item.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch {
    res.status(404).json({ error: "Item not found" });
  }
});
