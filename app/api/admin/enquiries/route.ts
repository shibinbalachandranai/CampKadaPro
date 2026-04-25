import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/admin-guard"
import { connectDB }    from "@/lib/mongodb"
import Enquiry          from "@/lib/models/Enquiry"

export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  const guard = await requireAdmin()
  if (guard) return guard

  const { searchParams } = req.nextUrl
  const filter: Record<string, string> = {}
  if (searchParams.get("status")) filter.status = searchParams.get("status")!
  if (searchParams.get("type"))   filter.type   = searchParams.get("type")!

  const page  = Math.max(1, Number(searchParams.get("page")  ?? 1))
  const limit = Math.min(50, Number(searchParams.get("limit") ?? 20))
  const skip  = (page - 1) * limit

  await connectDB()
  const [enquiries, total] = await Promise.all([
    Enquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Enquiry.countDocuments(filter),
  ])

  return NextResponse.json({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    enquiries: enquiries.map((e: any) => ({ ...e, _id: String(e._id) })),
    total,
    page,
    pages: Math.ceil(total / limit),
  })
}
