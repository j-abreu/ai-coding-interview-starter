import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../lib/api";
import { useHealth } from "./useHealth";

vi.mock("../lib/api", () => ({
  api: {
    getHealth: vi.fn(),
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useHealth", () => {
  it("starts in the loading state and moves to connected on success", async () => {
    vi.mocked(api.getHealth).mockResolvedValue({ status: "ok" });

    const { result } = renderHook(() => useHealth());

    expect(result.current.state).toBe("loading");
    await waitFor(() => expect(result.current.state).toBe("connected"));
    expect(result.current.error).toBeNull();
  });

  it("moves to the error state when the health check fails", async () => {
    vi.mocked(api.getHealth).mockRejectedValue(new Error("network down"));

    const { result } = renderHook(() => useHealth());

    await waitFor(() => expect(result.current.state).toBe("error"));
    expect(result.current.error).toBe("network down");
  });
});
