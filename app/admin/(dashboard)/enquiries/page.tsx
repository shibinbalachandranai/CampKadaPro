import type { Metadata } from "next"
import { connectDB } from "@/lib/mongodb"
import EnquiryModel from "@/lib/models/Enquiry"
import EnquiriesClient from "@/components/admin/EnquiriesClient"
import NoDatabase from "@/components/admin/NoDatabase"

export const metadata: Metadata = { title: "Enquiries — Admin" }
export const dynamic = "force-dynamic"

export default async function AdminEnquiriesPage() {
  try {
    await connectDB()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const docs = await EnquiryModel.find({}).sort({ createdAt: -1 }).lean() as any[]
    const enquiries = docs.map(e => ({
      _id: String(e._id), name: e.name, email: e.email, phone: e.phone,
      type: e.type, item: e.item, message: e.message, details: e.details,
      status: e.status, createdAt: e.createdAt?.toISOString(),
    }))
    return <EnquiriesClient initialEnquiries={enquiries} />
  } catch {
    return <NoDatabase />
  }
}
