import { revalidatePath } from "next/cache"

type ItemType = "product" | "rental" | "service"

const basePath: Record<ItemType, string> = {
  product: "/shop",
  rental:  "/rentals",
  service: "/services",
}

export function revalidateItem(type: ItemType, slug: string, oldSlug?: string) {
  const base = basePath[type]
  revalidatePath(base)
  revalidatePath(`${base}/${slug}`)
  if (oldSlug && oldSlug !== slug) {
    revalidatePath(`${base}/${oldSlug}`)
  }
}
