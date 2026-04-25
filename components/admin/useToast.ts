"use client"

import { useState, useCallback } from "react"

export type ToastType = "success" | "error"

interface Toast {
  message: string
  type: ToastType
  id: number
}

export function useToast() {
  const [toast, setToast] = useState<Toast | null>(null)

  const showToast = useCallback((message: string, type: ToastType = "success") => {
    const id = Date.now()
    setToast({ message, type, id })
    setTimeout(() => setToast(t => t?.id === id ? null : t), 3500)
  }, [])

  return { toast, showToast }
}
