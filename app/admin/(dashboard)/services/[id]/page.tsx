import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { connectDB } from "@/lib/mongodb"
import ServiceModel from "@/lib/models/Service"
import ItemForm from "@/components/admin/ItemForm"

export const metadata: Metadata = { title: "Edit Service — Admin" }
export const dynamic = "force-dynamic"

interface Props { params: Promise<{ id: string }> }

export default async function EditServicePage({ params }: Props) {
  const { id } = await params
  await connectDB()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const doc = await ServiceModel.findById(id).lean() as any
  if (!doc) notFound()

  const service = { ...doc, _id: String(doc._id) }

  return (
    <div>
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/admin/services" className="hover:text-bark transition-colors">Services</Link>
        <span>›</span>
        <span className="text-bark">{service.name}</span>
      </div>
      <h1 className="text-2xl font-bold text-bark mb-6">Edit Service</h1>
      <ItemForm variant="service" defaultValues={service} itemId={service._id} />
    </div>
  )
}
