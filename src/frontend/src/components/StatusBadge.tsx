import { Type } from "../backend.d";

interface StatusBadgeProps {
  status: Type;
}

const labels: Record<Type, string> = {
  [Type.draft]: "Draft",
  [Type.active]: "Active",
  [Type.closed]: "Closed",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const cls =
    status === Type.active
      ? "status-active"
      : status === Type.closed
        ? "status-closed"
        : "status-draft";

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {labels[status]}
    </span>
  );
}
