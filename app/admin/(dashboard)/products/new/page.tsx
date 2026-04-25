import type { Metadata } from "next"
import Link from "next/link"
import ItemForm from "@/components/admin/ItemForm"

export const metadata: Metadata = { title: "New Product — Admin" }

export default function NewProductPage() {
  return (
    <div>
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/admin/products" className="hover:text-bark transition-colors">Products</Link>
        <span>›</span>
        <span className="text-bark">New Product</span>
      </div>
      <h1 className="text-2xl font-bold text-bark mb-6">New Product</h1>
      <ItemForm variant="product" />
    </div>
  )
}
