import type { Metadata } from "next"
import { connectDB } from "@/lib/mongodb"
import SiteConfigModel from "@/lib/models/SiteConfig"
import SiteConfigClient from "@/components/admin/SiteConfigClient"
import NoDatabase from "@/components/admin/NoDatabase"
import type { FeaturedCategory } from "@/lib/models/SiteConfig"
import { PRODUCT_CATEGORIES, RENTAL_CATEGORIES, SERVICE_CATEGORIES } from "@/lib/constants/categories"

export const metadata: Metadata = { title: "Site Config — Admin" }
export const dynamic = "force-dynamic"

const DEFAULT_FEATURED: FeaturedCategory[] = [
  { title: "Camping Tents",   subtitle: "Durable & Comfortable",  image: "/images/home/camp_tents.png",      category: "Tents & Shelters",    order: 0 },
  { title: "Hiking Gear",     subtitle: "Backpacks & Equipment",  image: "/images/home/hiking_gear.png",     category: "Vehicle Accessories", order: 1 },
  { title: "Outdoor Gadgets", subtitle: "Tools & Accessories",    image: "/images/home/outdoor_gadgets.png", category: "Lighting",            order: 2 },
]

export default async function SiteConfigPage() {
  try {
    await connectDB()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const config = await SiteConfigModel.findOne({ key: "main" }).lean() as any

    const featured: FeaturedCategory[] = config?.featuredCategories?.length
      ? config.featuredCategories : DEFAULT_FEATURED

    const productCategories: string[] = config?.productCategories?.length
      ? config.productCategories : [...PRODUCT_CATEGORIES]

    const rentalCategories: string[] = config?.rentalCategories?.length
      ? config.rentalCategories : [...RENTAL_CATEGORIES]

    const serviceCategories: string[] = config?.serviceCategories?.length
      ? config.serviceCategories : [...SERVICE_CATEGORIES]

    return (
      <SiteConfigClient
        initialFeatured={featured}
        initialProductCategories={productCategories}
        initialRentalCategories={rentalCategories}
        initialServiceCategories={serviceCategories}
      />
    )
  } catch {
    return <NoDatabase />
  }
}
