import { Router } from "express";
import { itemRoutes } from "./item.routes";
import { userRoutes } from "./user.routes";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => res.json({ status: "ok" }));
apiRouter.use("/items", itemRoutes);
apiRouter.use("/users", userRoutes);
