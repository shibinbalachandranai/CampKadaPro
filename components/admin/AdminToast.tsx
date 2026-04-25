"use client"

import { cn } from "@/lib/utils"
import type { ToastType } from "./useToast"

interface AdminToastProps {
  message: string
  type: ToastType
}

export default function AdminToast({ message, type }: AdminToastProps) {
  return (
    <div
      className={cn(
        "fixed bottom-6 left-6 z-50 flex items-center gap-3 rounded-xl px-4 py-3 shadow-lg",
        "text-sm font-medium animate-in slide-in-from-bottom-2 duration-200",
        type === "success"
          ? "bg-forest text-white"
          : "bg-red-600 text-white"
      )}
    >
      <span>{type === "success" ? "✓" : "✕"}</span>
      {message}
    </div>
  )
}
