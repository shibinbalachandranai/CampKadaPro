import type { Metadata } from "next"
import { connectDB } from "@/lib/mongodb"
import ServiceModel from "@/lib/models/Service"
import ItemListClient from "@/components/admin/ItemListClient"
import NoDatabase from "@/components/admin/NoDatabase"

export const metadata: Metadata = { title: "Services — Admin" }
export const dynamic = "force-dynamic"

export default async function AdminServicesPage() {
  try {
    await connectDB()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const services = await ServiceModel.find({}).sort({ createdAt: -1 }).lean() as any[]
    const rows = services.map(s => ({
      _id: String(s._id), name: s.name, slug: s.slug,
      category: s.category, status: s.status, images: s.images,
      difficulty: s.difficulty,
    }))
    return <ItemListClient variant="service" initialItems={rows} />
  } catch {
    return <NoDatabase />
  }
}
