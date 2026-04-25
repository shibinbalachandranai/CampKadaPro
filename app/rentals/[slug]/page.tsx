import { notFound } from "next/navigation"
import Image from "next/image"
import { getRentalBySlug, getAllRentalSlugs } from "@/lib/data-access/rentals"
import Badge from "@/components/shared/Badge"
import EnquiryFormBase from "@/components/shared/EnquiryFormBase"
import type { Metadata } from "next"

export const dynamicParams = true

export async function generateStaticParams() {
  try {
    const slugs = await getAllRentalSlugs()
    return slugs.map(slug => ({ slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const rental = await getRentalBySlug(slug)
  return { title: rental?.name ?? "Rental Not Found" }
}

export default async function RentalDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const rental = await getRentalBySlug(slug)
  if (!rental) notFound()

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {/* Image */}
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-sand-light">
          {rental.images[0] ? (
            <Image src={rental.images[0].url} alt={rental.images[0].alt || rental.name} fill className="object-cover" priority />
          ) : (
            <div className="flex h-full items-center justify-center text-sand">
              <svg className="h-24 w-24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col gap-6">
          <div>
            <p className="text-sm text-bark/50 uppercase tracking-widest mb-1">{rental.category}</p>
            <h1 className="text-3xl font-bold text-bark">{rental.name}</h1>
            <div className="mt-3 flex items-center gap-3">
              <Badge variant={rental.available ? "available" : "unavailable"}>
                {rental.available ? "Available" : "Unavailable"}
              </Badge>
            </div>
            <p className="mt-2 text-sm text-bark/50">Pricing available on enquiry — get in touch below.</p>
          </div>

          <p className="text-bark/70 leading-relaxed">{rental.description}</p>

          {rental.tags && rental.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {rental.tags.map((tag) => (
                <Badge key={tag} variant="default">{tag}</Badge>
              ))}
            </div>
          )}

          <div className="border-t border-sand/60 pt-6">
            <h2 className="text-lg font-semibold text-bark mb-4">Enquire About This Rental</h2>
            <EnquiryFormBase type="rental" item={rental.name} />
          </div>
        </div>
      </div>
    </div>
  )
}
