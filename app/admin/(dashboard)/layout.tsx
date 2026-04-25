import type { ReactNode } from "react"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import AdminSidebar from "@/components/admin/AdminSidebar"
import AdminHeader  from "@/components/admin/AdminHeader"

export const metadata = { title: { template: "%s | CampKada Admin", default: "CampKada Admin" } }

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth()
  if (!session) redirect("/admin/login")

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <AdminHeader email={session.user?.email ?? ""} />
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
