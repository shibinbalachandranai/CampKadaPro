import { connectDB }  from "@/lib/mongodb"
import ServiceModel   from "@/lib/models/Service"
import type { Service } from "@/types"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toService(doc: any): Service {
  return { ...doc, _id: String(doc._id) } as Service
}

export async function getAllServices(): Promise<Service[]> {
  await connectDB()
  const docs = await ServiceModel.find({ status: { $ne: "archived" } })
    .sort({ createdAt: -1 })
    .lean()
  return docs.map(toService)
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  await connectDB()
  const doc = await ServiceModel.findOne({
    $or: [{ slug }, { previousSlugs: slug }],
  }).lean()
  if (!doc) return null
  return toService(doc)
}

export async function getAllServiceSlugs(): Promise<string[]> {
  await connectDB()
  const docs = await ServiceModel.find({}, { slug: 1 }).lean()
  return docs.map(d => String(d.slug))
}
