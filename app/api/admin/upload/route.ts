import { put }           from "@vercel/blob"
import { requireAdmin }  from "@/lib/admin-guard"
import { NextResponse }  from "next/server"

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"]
const MAX_BYTES     = 5 * 1024 * 1024

export async function POST(req: Request) {
  const guard = await requireAdmin()
  if (guard) return guard

  const formData = await req.formData()
  const file = formData.get("file") as File | null

  if (!file)                              return NextResponse.json({ error: "No file provided" },    { status: 400 })
  if (!ALLOWED_TYPES.includes(file.type)) return NextResponse.json({ error: "Invalid file type" },   { status: 400 })
  if (file.size > MAX_BYTES)              return NextResponse.json({ error: "File exceeds 5 MB" },    { status: 400 })

  const blob = await put(`campkada/${Date.now()}-${file.name}`, file, { access: "public" })

  return NextResponse.json(
    { url: blob.url, alt: "", width: 800, height: 800 },
    { status: 201 }
  )
}
