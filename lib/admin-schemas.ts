import { z } from "zod"

const imageAssetSchema = z.object({
  url:    z.string().url(),
  alt:    z.string().default(""),
  width:  z.coerce.number().int().positive().default(800),
  height: z.coerce.number().int().positive().default(800),
})

export const productSchema = z.object({
  slug:        z.string().min(1).regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens only"),
  name:        z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  price:       z.coerce.number().min(0, "Price must be 0 or more"),
  inStock:     z.boolean().default(true),
  images:      z.array(imageAssetSchema).default([]),
  category:    z.string().min(1, "Category is required"),
  tags:        z.array(z.string()).default([]),
  status:      z.enum(["active", "draft", "archived"]).default("active"),
})

export const rentalSchema = z.object({
  slug:        z.string().min(1).regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens only"),
  name:        z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  pricePerDay: z.coerce.number().min(0, "Price must be 0 or more"),
  available:   z.boolean().default(true),
  images:      z.array(imageAssetSchema).default([]),
  category:    z.string().min(1, "Category is required"),
  tags:        z.array(z.string()).default([]),
  status:      z.enum(["active", "draft", "archived"]).default("active"),
})

export const serviceSchema = z.object({
  slug:         z.string().min(1).regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens only"),
  name:         z.string().min(1, "Name is required"),
  description:  z.string().min(1, "Description is required"),
  difficulty:   z.enum(["beginner", "intermediate", "advanced"]),
  duration:     z.string().min(1, "Duration is required"),
  price:        z.coerce.number().min(0).optional(),
  maxGroupSize: z.coerce.number().int().positive().optional(),
  images:       z.array(imageAssetSchema).default([]),
  highlights:   z.array(z.string()).default([]),
  category:     z.string().optional(),
  status:       z.enum(["active", "draft", "archived"]).default("active"),
})

export const enquiryStatusSchema = z.object({
  status: z.enum(["new", "contacted", "resolved"]),
})
