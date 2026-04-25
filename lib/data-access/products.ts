import { connectDB }  from "@/lib/mongodb"
import ProductModel   from "@/lib/models/Product"
import type { Product } from "@/types"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toProduct(doc: any): Product {
  return { ...doc, _id: String(doc._id) } as Product
}

export async function getAllProducts(): Promise<Product[]> {
  await connectDB()
  const docs = await ProductModel.find({ status: { $ne: "archived" } })
    .sort({ createdAt: -1 })
    .lean()
  return docs.map(toProduct)
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  await connectDB()
  const doc = await ProductModel.findOne({
    $or: [{ slug }, { previousSlugs: slug }],
  }).lean()
  if (!doc) return null
  return toProduct(doc)
}

export async function getAllProductSlugs(): Promise<string[]> {
  await connectDB()
  const docs = await ProductModel.find({}, { slug: 1 }).lean()
  return docs.map(d => String(d.slug))
}
