import mongoose, { Schema, Document } from "mongoose"

const ImageAssetSchema = new Schema(
  {
    url:    { type: String, required: true },
    alt:    { type: String, default: "" },
    width:  { type: Number, default: 800 },
    height: { type: Number, default: 800 },
  },
  { _id: false }
)

export interface IProduct extends Document {
  slug: string
  name: string
  description: string
  price: number
  inStock: boolean
  images: { url: string; alt: string; width: number; height: number }[]
  category: string
  tags: string[]
  status: "active" | "draft" | "archived"
  previousSlugs: string[]
  createdAt: Date
  updatedAt: Date
}

const ProductSchema = new Schema<IProduct>(
  {
    slug:          { type: String, required: true, unique: true },
    name:          { type: String, required: true },
    description:   { type: String, required: true },
    price:         { type: Number, required: true, min: 0 },
    inStock:       { type: Boolean, default: true },
    images:        [ImageAssetSchema],
    category:      { type: String, required: true },
    tags:          [{ type: String }],
    status:        { type: String, enum: ["active", "draft", "archived"], default: "active" },
    previousSlugs: [{ type: String }],
  },
  { timestamps: true }
)

ProductSchema.index({ category: 1 })
ProductSchema.index({ name: "text", description: "text" })

export default mongoose.models.Product ||
  mongoose.model<IProduct>("Product", ProductSchema)
