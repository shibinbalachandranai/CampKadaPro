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

export interface IService extends Document {
  slug: string
  name: string
  description: string
  difficulty: "beginner" | "intermediate" | "advanced"
  duration: string
  price?: number
  maxGroupSize?: number
  images: { url: string; alt: string; width: number; height: number }[]
  highlights: string[]
  category?: string
  status: "active" | "draft" | "archived"
  previousSlugs: string[]
  createdAt: Date
  updatedAt: Date
}

const ServiceSchema = new Schema<IService>(
  {
    slug:         { type: String, required: true, unique: true },
    name:         { type: String, required: true },
    description:  { type: String, required: true },
    difficulty:   { type: String, enum: ["beginner", "intermediate", "advanced"], required: true },
    duration:     { type: String, required: true },
    price:        { type: Number, min: 0 },
    maxGroupSize: { type: Number, min: 1 },
    images:       [ImageAssetSchema],
    highlights:   [{ type: String }],
    category:     { type: String },
    status:       { type: String, enum: ["active", "draft", "archived"], default: "active" },
    previousSlugs:[{ type: String }],
  },
  { timestamps: true }
)


export default mongoose.models.Service ||
  mongoose.model<IService>("Service", ServiceSchema)
