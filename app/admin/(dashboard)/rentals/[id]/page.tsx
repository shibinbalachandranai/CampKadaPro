import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { connectDB } from "@/lib/mongodb"
import RentalModel from "@/lib/models/Rental"
import ItemForm from "@/components/admin/ItemForm"

export const metadata: Metadata = { title: "Edit Rental — Admin" }
export const dynamic = "force-dynamic"

interface Props { params: Promise<{ id: string }> }

export default async function EditRentalPage({ params }: Props) {
  const { id } = await params
  await connectDB()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const doc = await RentalModel.findById(id).lean() as any
  if (!doc) notFound()

  const rental = { ...doc, _id: String(doc._id) }

  return (
    <div>
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/admin/rentals" className="hover:text-bark transition-colors">Rentals</Link>
        <span>›</span>
        <span className="text-bark">{rental.name}</span>
      </div>
      <h1 className="text-2xl font-bold text-bark mb-6">Edit Rental</h1>
      <ItemForm variant="rental" defaultValues={rental} itemId={rental._id} />
    </div>
  )
}
