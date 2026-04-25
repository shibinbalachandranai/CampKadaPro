import { NextRequest, NextResponse } from "next/server"
import { requireAdmin }   from "@/lib/admin-guard"
import { connectDB }      from "@/lib/mongodb"
import SiteConfigModel    from "@/lib/models/SiteConfig"
import { revalidatePath } from "next/cache"
import { z } from "zod"

const featuredCategorySchema = z.object({
  title:    z.string().min(1),
  subtitle: z.string().default(""),
  image:    z.string().default(""),
  category: z.string().default(""),
  order:    z.number().int().default(0),
})

const bodySchema = z.object({
  featuredCategories: z.array(featuredCategorySchema).optional(),
  productCategories:  z.array(z.string().min(1)).optional(),
  rentalCategories:   z.array(z.string().min(1)).optional(),
  serviceCategories:  z.array(z.string().min(1)).optional(),
})

export async function GET() {
  const guard = await requireAdmin("read")
  if (guard) return guard

  await connectDB()
  const config = await SiteConfigModel.findOne({ key: "main" }).lean()
  return NextResponse.json(config ?? {})
}

export async function PATCH(req: NextRequest) {
  const guard = await requireAdmin()
  if (guard) return guard

  const body   = await req.json()
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const config = await SiteConfigModel.findOneAndUpdate(
    { key: "main" },
    { $set: parsed.data },
    { upsert: true, new: true }
  ).lean()

  revalidatePath("/")
  revalidatePath("/shop")
  revalidatePath("/rentals")
  revalidatePath("/services")
  return NextResponse.json(config)
}
