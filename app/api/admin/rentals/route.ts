import { NextRequest, NextResponse } from "next/server"
import { requireAdmin }   from "@/lib/admin-guard"
import { connectDB }      from "@/lib/mongodb"
import RentalModel        from "@/lib/models/Rental"
import { rentalSchema }   from "@/lib/admin-schemas"
import { revalidateItem } from "@/lib/revalidate-item"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ser(doc: any) { return { ...doc, _id: String(doc._id) } }

export async function GET() {
  const guard = await requireAdmin()
  if (guard) return guard

  await connectDB()
  const rentals = await RentalModel.find({}).sort({ createdAt: -1 }).lean()
  return NextResponse.json(rentals.map(ser))
}

export async function POST(req: NextRequest) {
  const guard = await requireAdmin()
  if (guard) return guard

  const body   = await req.json()
  const parsed = rentalSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const existing = await RentalModel.findOne({ slug: parsed.data.slug })
  if (existing) return NextResponse.json({ error: "Slug already exists" }, { status: 409 })

  const rental = await RentalModel.create(parsed.data)
  revalidateItem("rental", parsed.data.slug)
  return NextResponse.json({ _id: rental._id.toString() }, { status: 201 })
}
