import { NextRequest, NextResponse } from "next/server"
import { requireAdmin }   from "@/lib/admin-guard"
import { connectDB }      from "@/lib/mongodb"
import RentalModel        from "@/lib/models/Rental"
import { rentalSchema }   from "@/lib/admin-schemas"
import { revalidateItem } from "@/lib/revalidate-item"

type Params = { params: Promise<{ id: string }> }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ser(doc: any) { return { ...doc, _id: String(doc._id) } }

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireAdmin()
  if (guard) return guard

  const { id } = await params
  await connectDB()
  const rental = await RentalModel.findById(id).lean() as Record<string, unknown> | null
  if (!rental) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(ser(rental))
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const guard = await requireAdmin()
  if (guard) return guard

  const { id } = await params
  const body   = await req.json()
  const { slug: _slug, ...updateBody } = body
  void _slug

  const parsed = rentalSchema.omit({ slug: true }).partial().safeParse(updateBody)
  if (!parsed.success) return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const rental = await RentalModel.findByIdAndUpdate(id, parsed.data, { new: true }).lean() as Record<string, unknown> | null
  if (!rental) return NextResponse.json({ error: "Not found" }, { status: 404 })

  revalidateItem("rental", String(rental.slug))
  return NextResponse.json(ser(rental))
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const guard = await requireAdmin()
  if (guard) return guard

  const { id } = await params
  await connectDB()
  const rental = await RentalModel.findByIdAndDelete(id).lean() as Record<string, unknown> | null
  if (!rental) return NextResponse.json({ error: "Not found" }, { status: 404 })

  revalidateItem("rental", String(rental.slug))
  return NextResponse.json({ success: true })
}
