import { useHealth, type HealthState } from "../hooks/useHealth";

const LABEL: Record<HealthState, string> = {
  loading: "Checking backend…",
  connected: "Backend connected",
  error: "Backend unreachable",
};

const DOT_STYLES: Record<HealthState, string> = {
  loading: "bg-neutral-400",
  connected: "bg-emerald-500",
  error: "bg-red-500",
};

export function ConnectionStatus() {
  const { state, error } = useHealth();

  return (
    <div className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
      <span className={`h-2 w-2 rounded-full ${DOT_STYLES[state]}`} />
      <span>{LABEL[state]}</span>
      {state === "error" && error && <span className="text-red-500">({error})</span>}
    </div>
  );
}
