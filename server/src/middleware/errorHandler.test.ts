import type { Request, Response } from "express";
import { z } from "zod";
import { describe, expect, it, vi } from "vitest";
import { NotFoundError } from "../errors/AppError";
import { errorHandler } from "./errorHandler";

function mockResponse() {
  const res = {} as Response;
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe("errorHandler", () => {
  it("maps AppError subclasses to their status code", () => {
    const res = mockResponse();

    errorHandler(new NotFoundError("Widget not found"), {} as Request, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: "Widget not found" });
  });

  it("maps ZodError to a 400 with the flattened validation errors", () => {
    const res = mockResponse();
    const result = z.object({ title: z.string().min(1) }).safeParse({ title: "" });

    errorHandler(result.error!, {} as Request, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: result.error!.flatten() });
  });

  it("falls back to 500 for unrecognized errors", () => {
    const res = mockResponse();
    vi.spyOn(console, "error").mockImplementation(() => {});

    errorHandler(new Error("boom"), {} as Request, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});
