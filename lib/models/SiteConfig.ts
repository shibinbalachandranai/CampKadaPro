import mongoose, { Schema } from "mongoose"

export interface FeaturedCategory {
  title:    string
  subtitle: string
  image:    string
  category: string
  order:    number
}

export interface ISiteConfig {
  key: string
  featuredCategories: FeaturedCategory[]
  productCategories:  string[]
  rentalCategories:   string[]
  serviceCategories:  string[]
}

const FeaturedCategorySchema = new Schema<FeaturedCategory>({
  title:    { type: String, required: true },
  subtitle: { type: String, default: "" },
  image:    { type: String, default: "" },
  category: { type: String, default: "" },
  order:    { type: Number, default: 0 },
}, { _id: false })

const SiteConfigSchema = new Schema<ISiteConfig>({
  key:                { type: String, required: true, unique: true },
  featuredCategories: { type: [FeaturedCategorySchema], default: [] },
  productCategories:  { type: [String], default: [] },
  rentalCategories:   { type: [String], default: [] },
  serviceCategories:  { type: [String], default: [] },
})

export default mongoose.models.SiteConfig ||
  mongoose.model<ISiteConfig>("SiteConfig", SiteConfigSchema)
