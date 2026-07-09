import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";

export const usersRouter = Router();

const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(120),
});

usersRouter.get("/", async (_req, res) => {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });
  res.json(users);
});

usersRouter.post("/", async (req, res) => {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  try {
    const user = await prisma.user.create({ data: parsed.data });
    res.status(201).json(user);
  } catch {
    res.status(409).json({ error: "Email already in use" });
  }
});
