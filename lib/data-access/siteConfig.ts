import { connectDB } from "@/lib/mongodb"
import SiteConfigModel, { type FeaturedCategory } from "@/lib/models/SiteConfig"
import { PRODUCT_CATEGORIES, RENTAL_CATEGORIES, SERVICE_CATEGORIES } from "@/lib/constants/categories"

const DEFAULT_FEATURED: FeaturedCategory[] = [
  { title: "Camping Tents",   subtitle: "Durable & Comfortable",  image: "/images/home/camp_tents.png",      category: "Tents & Shelters",    order: 0 },
  { title: "Hiking Gear",     subtitle: "Backpacks & Equipment",  image: "/images/home/hiking_gear.png",     category: "Vehicle Accessories", order: 1 },
  { title: "Outdoor Gadgets", subtitle: "Tools & Accessories",    image: "/images/home/outdoor_gadgets.png", category: "Lighting",            order: 2 },
]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getConfig(): Promise<any> {
  try {
    await connectDB()
    return await SiteConfigModel.findOne({ key: "main" }).lean()
  } catch { return null }
}

export async function getFeaturedCategories(): Promise<FeaturedCategory[]> {
  const config = await getConfig()
  if (config?.featuredCategories?.length) {
    return [...config.featuredCategories].sort((a, b) => a.order - b.order)
  }
  return DEFAULT_FEATURED
}

export async function getProductCategories(): Promise<string[]> {
  const config = await getConfig()
  return config?.productCategories?.length
    ? config.productCategories
    : [...PRODUCT_CATEGORIES]
}

export async function getRentalCategories(): Promise<string[]> {
  const config = await getConfig()
  return config?.rentalCategories?.length
    ? config.rentalCategories
    : [...RENTAL_CATEGORIES]
}

export async function getServiceCategories(): Promise<string[]> {
  const config = await getConfig()
  return config?.serviceCategories?.length
    ? config.serviceCategories
    : [...SERVICE_CATEGORIES]
}
