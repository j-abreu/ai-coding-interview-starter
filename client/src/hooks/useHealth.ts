import { useEffect, useState } from "react";
import { api } from "../lib/api";

export type HealthState = "loading" | "connected" | "error";

export function useHealth() {
  const [state, setState] = useState<HealthState>("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getHealth()
      .then(() => setState("connected"))
      .catch((err) => {
        setState("error");
        setError(String(err.message ?? err));
      });
  }, []);

  return { state, error };
}
