import { getAllProducts } from "@/lib/data-access/products"
import ItemCard from "@/components/shared/ItemCard"
import SectionHeading from "@/components/shared/SectionHeading"
import CategoryTabs from "@/components/shared/CategoryTabs"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Shop" }
export const revalidate = 300

interface Props {
  searchParams: Promise<{ category?: string }>
}

export default async function ShopPage({ searchParams }: Props) {
  const { category } = await searchParams
  const allProducts  = await getAllProducts().catch(() => [])

  const categories = Array.from(
    new Set(allProducts.map(p => p.category).filter(Boolean))
  ).sort() as string[]

  const products = category
    ? allProducts.filter(p => p.category === category)
    : allProducts

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
      <SectionHeading
        title="Gear Shop"
        subtitle="Curated outdoor gear — tested, trusted, trail-ready."
        className="mb-8"
      />

      <CategoryTabs categories={categories} active={category} basePath="/shop" />

      {products.length === 0 ? (
        <p className="text-center text-bark/50 py-16">No products in this category yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-8">
          {products.map((product) => (
            <ItemCard key={product.slug} variant="shop" item={product} />
          ))}
        </div>
      )}
    </div>
  )
}
