import { cn } from "@/lib/utils"

type Status = "new" | "contacted" | "resolved"

const styles: Record<Status, string> = {
  new:        "bg-amber-100 text-amber-800",
  contacted:  "bg-blue-100 text-blue-800",
  resolved:   "bg-green-100 text-green-800",
}

export default function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", styles[status])}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}
