import Link from "next/link"
import type { Metadata } from "next"
import { connectDB } from "@/lib/mongodb"
import ProductModel from "@/lib/models/Product"
import RentalModel from "@/lib/models/Rental"
import ServiceModel from "@/lib/models/Service"
import EnquiryModel from "@/lib/models/Enquiry"

export const metadata: Metadata = { title: "Dashboard" }
export const dynamic = "force-dynamic"

async function getCounts() {
  try {
    await connectDB()
    const [products, rentals, services, enquiries, newEnquiries] = await Promise.all([
      ProductModel.countDocuments(),
      RentalModel.countDocuments(),
      ServiceModel.countDocuments(),
      EnquiryModel.countDocuments(),
      EnquiryModel.countDocuments({ status: "new" }),
    ])
    return { products, rentals, services, enquiries, newEnquiries }
  } catch {
    return { products: 0, rentals: 0, services: 0, enquiries: 0, newEnquiries: 0 }
  }
}

export default async function AdminDashboard() {
  const counts = await getCounts()

  const sections = [
    {
      href: "/admin/products",
      label: "Products",
      description: "Manage gear for sale",
      count: counts.products,
      unit: "items",
    },
    {
      href: "/admin/rentals",
      label: "Rentals",
      description: "Manage rental inventory",
      count: counts.rentals,
      unit: "items",
    },
    {
      href: "/admin/services",
      label: "Services",
      description: "Manage guided experiences",
      count: counts.services,
      unit: "experiences",
    },
    {
      href: "/admin/enquiries",
      label: "Enquiries",
      description: "View & respond to enquiries",
      count: counts.enquiries,
      unit: "total",
      badge: counts.newEnquiries > 0 ? counts.newEnquiries : undefined,
    },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-bark mb-2">Dashboard</h1>
      <p className="text-sm text-gray-500 mb-8">Welcome back. Manage your CampKada content below.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {sections.map(({ href, label, description, count, unit, badge }) => (
          <Link
            key={href}
            href={href}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-100
                       hover:border-forest hover:shadow-md transition-all group relative"
          >
            {badge != null && (
              <span className="absolute top-4 right-4 flex items-center justify-center
                               w-5 h-5 rounded-full bg-red-500 text-white text-xs font-bold">
                {badge}
              </span>
            )}
            <p className="text-3xl font-bold text-bark group-hover:text-forest transition-colors">
              {count}
            </p>
            <p className="text-xs text-gray-400 mt-0.5 mb-3">{unit}</p>
            <p className="text-base font-semibold text-bark group-hover:text-forest transition-colors">
              {label}
            </p>
            <p className="text-sm text-gray-500 mt-0.5">{description}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
