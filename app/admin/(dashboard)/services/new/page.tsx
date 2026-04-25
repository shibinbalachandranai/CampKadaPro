import type { Metadata } from "next"
import Link from "next/link"
import ItemForm from "@/components/admin/ItemForm"

export const metadata: Metadata = { title: "New Service — Admin" }

export default function NewServicePage() {
  return (
    <div>
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/admin/services" className="hover:text-bark transition-colors">Services</Link>
        <span>›</span>
        <span className="text-bark">New Service</span>
      </div>
      <h1 className="text-2xl font-bold text-bark mb-6">New Service</h1>
      <ItemForm variant="service" />
    </div>
  )
}
