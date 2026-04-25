import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { connectDB } from "@/lib/mongodb"
import ProductModel from "@/lib/models/Product"
import ItemForm from "@/components/admin/ItemForm"

export const metadata: Metadata = { title: "Edit Product — Admin" }
export const dynamic = "force-dynamic"

interface Props { params: Promise<{ id: string }> }

export default async function EditProductPage({ params }: Props) {
  const { id } = await params
  await connectDB()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const doc = await ProductModel.findById(id).lean() as any
  if (!doc) notFound()

  const product = { ...doc, _id: String(doc._id) }

  return (
    <div>
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/admin/products" className="hover:text-bark transition-colors">Products</Link>
        <span>›</span>
        <span className="text-bark">{product.name}</span>
      </div>
      <h1 className="text-2xl font-bold text-bark mb-6">Edit Product</h1>
      <ItemForm variant="product" defaultValues={product} itemId={product._id} />
    </div>
  )
}
