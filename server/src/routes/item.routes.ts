import { Router } from "express";
import { itemController } from "../controllers/item.controller";
import { asyncHandler } from "../middleware/asyncHandler";

export const itemRoutes = Router();

itemRoutes.get("/", asyncHandler(itemController.list));
itemRoutes.get("/:id", asyncHandler(itemController.get));
itemRoutes.post("/", asyncHandler(itemController.create));
itemRoutes.patch("/:id", asyncHandler(itemController.update));
itemRoutes.delete("/:id", asyncHandler(itemController.remove));
