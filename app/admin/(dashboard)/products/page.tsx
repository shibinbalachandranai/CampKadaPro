import type { Metadata } from "next"
import { connectDB } from "@/lib/mongodb"
import ProductModel from "@/lib/models/Product"
import ItemListClient from "@/components/admin/ItemListClient"
import NoDatabase from "@/components/admin/NoDatabase"

export const metadata: Metadata = { title: "Products — Admin" }
export const dynamic = "force-dynamic"

export default async function AdminProductsPage() {
  try {
    await connectDB()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const products = await ProductModel.find({}).sort({ createdAt: -1 }).lean() as any[]
    const rows = products.map(p => ({
      _id: String(p._id), name: p.name, slug: p.slug,
      category: p.category, status: p.status, images: p.images,
      price: p.price, inStock: p.inStock,
    }))
    return <ItemListClient variant="product" initialItems={rows} />
  } catch {
    return <NoDatabase />
  }
}
