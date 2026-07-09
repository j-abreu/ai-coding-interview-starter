import { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { Owner } from "../types/item";

export function useUsers() {
  const [users, setUsers] = useState<Owner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getUsers()
      .then(setUsers)
      .catch((err) => setError(String(err.message ?? err)))
      .finally(() => setLoading(false));
  }, []);

  return { users, loading, error };
}
