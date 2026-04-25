import { NextRequest, NextResponse }  from "next/server"
import { requireAdmin }               from "@/lib/admin-guard"
import { connectDB }                  from "@/lib/mongodb"
import Enquiry                        from "@/lib/models/Enquiry"
import { enquiryStatusSchema }        from "@/lib/admin-schemas"

type Params = { params: Promise<{ id: string }> }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ser(doc: any) { return { ...doc, _id: String(doc._id) } }

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireAdmin()
  if (guard) return guard

  const { id } = await params
  await connectDB()
  const enquiry = await Enquiry.findById(id).lean() as Record<string, unknown> | null
  if (!enquiry) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(ser(enquiry))
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const guard = await requireAdmin()
  if (guard) return guard

  const body   = await req.json()
  const parsed = enquiryStatusSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 })

  const { id } = await params
  await connectDB()
  const enquiry = await Enquiry.findByIdAndUpdate(
    id,
    { status: parsed.data.status },
    { new: true }
  ).lean() as Record<string, unknown> | null
  if (!enquiry) return NextResponse.json({ error: "Not found" }, { status: 404 })

  return NextResponse.json(ser(enquiry))
}
