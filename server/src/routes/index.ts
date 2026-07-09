import { Router } from "express";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => res.json({ status: "ok" }));

// Mount feature routers here as they're built, e.g.:
// apiRouter.use("/widgets", widgetRoutes);
