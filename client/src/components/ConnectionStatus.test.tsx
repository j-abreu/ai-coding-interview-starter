import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../lib/api";
import { ConnectionStatus } from "./ConnectionStatus";

vi.mock("../lib/api", () => ({
  api: {
    getHealth: vi.fn(),
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ConnectionStatus", () => {
  it("shows a connected message once the health check resolves", async () => {
    vi.mocked(api.getHealth).mockResolvedValue({ status: "ok" });

    render(<ConnectionStatus />);

    await waitFor(() => expect(screen.getByText("Backend connected")).toBeInTheDocument());
  });

  it("shows an error message when the health check fails", async () => {
    vi.mocked(api.getHealth).mockRejectedValue(new Error("network down"));

    render(<ConnectionStatus />);

    await waitFor(() => expect(screen.getByText("Backend unreachable")).toBeInTheDocument());
    expect(screen.getByText("(network down)")).toBeInTheDocument();
  });
});
