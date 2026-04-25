import type { Metadata } from "next"
import { connectDB } from "@/lib/mongodb"
import RentalModel from "@/lib/models/Rental"
import ItemListClient from "@/components/admin/ItemListClient"
import NoDatabase from "@/components/admin/NoDatabase"

export const metadata: Metadata = { title: "Rentals — Admin" }
export const dynamic = "force-dynamic"

export default async function AdminRentalsPage() {
  try {
    await connectDB()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rentals = await RentalModel.find({}).sort({ createdAt: -1 }).lean() as any[]
    const rows = rentals.map(r => ({
      _id: String(r._id), name: r.name, slug: r.slug,
      category: r.category, status: r.status, images: r.images,
      pricePerDay: r.pricePerDay, available: r.available,
    }))
    return <ItemListClient variant="rental" initialItems={rows} />
  } catch {
    return <NoDatabase />
  }
}
