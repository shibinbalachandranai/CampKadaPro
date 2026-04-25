import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

export async function requireAdmin(
  _role: "read" | "write" = "write"
): Promise<NextResponse | null> {
  const session = await auth()
  const userRole = (session?.user as { role?: string } | undefined)?.role
  if (!session || userRole !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  return null
}
