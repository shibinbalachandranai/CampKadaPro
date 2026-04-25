export const PRODUCT_CATEGORIES = [
  "Rooftop Tents",
  "Tents & Shelters",
  "Vehicle Recovery",
  "Vehicle Accessories",
  "Seating & Comfort",
  "Lighting",
  "Technical Gear",
] as const

export const RENTAL_CATEGORIES = [
  "Shelter",
  "Photography",
  "Water Sports",
  "Cooking",
  "Winter",
  "Optics",
  "Power",
] as const

export const SERVICE_CATEGORIES = [
  "Trekking",
  "Climbing",
  "Cycling",
  "Expedition",
  "Water Sports",
  "Photography",
] as const

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]
export type RentalCategory  = (typeof RENTAL_CATEGORIES)[number]
export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number]
