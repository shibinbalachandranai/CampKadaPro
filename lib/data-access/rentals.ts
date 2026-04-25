import { connectDB } from "@/lib/mongodb"
import RentalModel   from "@/lib/models/Rental"
import type { Rental } from "@/types"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toRental(doc: any): Rental {
  return { ...doc, _id: String(doc._id) } as Rental
}

export async function getAllRentals(): Promise<Rental[]> {
  await connectDB()
  const docs = await RentalModel.find({ status: { $ne: "archived" } })
    .sort({ createdAt: -1 })
    .lean()
  return docs.map(toRental)
}

export async function getRentalBySlug(slug: string): Promise<Rental | null> {
  await connectDB()
  const doc = await RentalModel.findOne({
    $or: [{ slug }, { previousSlugs: slug }],
  }).lean()
  if (!doc) return null
  return toRental(doc)
}

export async function getAllRentalSlugs(): Promise<string[]> {
  await connectDB()
  const docs = await RentalModel.find({}, { slug: 1 }).lean()
  return docs.map(d => String(d.slug))
}
