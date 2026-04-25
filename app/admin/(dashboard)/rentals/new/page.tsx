import type { Metadata } from "next"
import Link from "next/link"
import ItemForm from "@/components/admin/ItemForm"

export const metadata: Metadata = { title: "New Rental — Admin" }

export default function NewRentalPage() {
  return (
    <div>
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/admin/rentals" className="hover:text-bark transition-colors">Rentals</Link>
        <span>›</span>
        <span className="text-bark">New Rental</span>
      </div>
      <h1 className="text-2xl font-bold text-bark mb-6">New Rental</h1>
      <ItemForm variant="rental" />
    </div>
  )
}
