import { Router } from "express";
import { userController } from "../controllers/user.controller";
import { asyncHandler } from "../middleware/asyncHandler";

export const userRoutes = Router();

userRoutes.get("/", asyncHandler(userController.list));
userRoutes.post("/", asyncHandler(userController.create));
