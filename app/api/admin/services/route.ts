import { NextRequest, NextResponse } from "next/server"
import { requireAdmin }    from "@/lib/admin-guard"
import { connectDB }       from "@/lib/mongodb"
import ServiceModel        from "@/lib/models/Service"
import { serviceSchema }   from "@/lib/admin-schemas"
import { revalidateItem }  from "@/lib/revalidate-item"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ser(doc: any) { return { ...doc, _id: String(doc._id) } }

export async function GET() {
  const guard = await requireAdmin()
  if (guard) return guard

  await connectDB()
  const services = await ServiceModel.find({}).sort({ createdAt: -1 }).lean()
  return NextResponse.json(services.map(ser))
}

export async function POST(req: NextRequest) {
  const guard = await requireAdmin()
  if (guard) return guard

  const body   = await req.json()
  const parsed = serviceSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const existing = await ServiceModel.findOne({ slug: parsed.data.slug })
  if (existing) return NextResponse.json({ error: "Slug already exists" }, { status: 409 })

  const service = await ServiceModel.create(parsed.data)
  revalidateItem("service", parsed.data.slug)
  return NextResponse.json({ _id: service._id.toString() }, { status: 201 })
}
