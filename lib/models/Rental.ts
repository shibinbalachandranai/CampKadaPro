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

export interface IRental extends Document {
  slug: string
  name: string
  description: string
  pricePerDay: number
  available: boolean
  images: { url: string; alt: string; width: number; height: number }[]
  category: string
  tags: string[]
  status: "active" | "draft" | "archived"
  previousSlugs: string[]
  createdAt: Date
  updatedAt: Date
}

const RentalSchema = new Schema<IRental>(
  {
    slug:          { type: String, required: true, unique: true },
    name:          { type: String, required: true },
    description:   { type: String, required: true },
    pricePerDay:   { type: Number, required: true, min: 0 },
    available:     { type: Boolean, default: true },
    images:        [ImageAssetSchema],
    category:      { type: String, required: true },
    tags:          [{ type: String }],
    status:        { type: String, enum: ["active", "draft", "archived"], default: "active" },
    previousSlugs: [{ type: String }],
  },
  { timestamps: true }
)

RentalSchema.index({ category: 1 })

export default mongoose.models.Rental ||
  mongoose.model<IRental>("Rental", RentalSchema)
