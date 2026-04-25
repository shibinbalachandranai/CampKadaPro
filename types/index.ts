export interface ImageAsset {
  url: string
  alt: string
  width: number
  height: number
}

export interface Product {
  _id?: string
  slug: string
  name: string
  description: string
  price: number
  inStock: boolean
  images: ImageAsset[]
  category: string
  tags?: string[]
  status?: "active" | "draft" | "archived"
  previousSlugs?: string[]
}

export interface Rental {
  _id?: string
  slug: string
  name: string
  description: string
  pricePerDay: number
  available: boolean
  images: ImageAsset[]
  category: string
  tags?: string[]
  status?: "active" | "draft" | "archived"
  previousSlugs?: string[]
}

export interface Service {
  _id?: string
  slug: string
  name: string
  description: string
  difficulty: "beginner" | "intermediate" | "advanced"
  duration: string
  price?: number
  maxGroupSize?: number
  images: ImageAsset[]
  highlights?: string[]
  category?: string
  status?: "active" | "draft" | "archived"
  previousSlugs?: string[]
}

// TODO Phase 2: add Order, Booking, Cart interfaces
