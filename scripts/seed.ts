import { config } from "dotenv"
config({ path: ".env.local" })

import { connectDB } from "../lib/mongodb"
import ProductModel  from "../lib/models/Product"
import RentalModel   from "../lib/models/Rental"
import ServiceModel  from "../lib/models/Service"
import { products }  from "../lib/data/products"
import { rentals }   from "../lib/data/rentals"
import { services }  from "../lib/data/services"

async function main() {
  await connectDB()
  console.log("Connected to MongoDB")

  for (const p of products) {
    const doc = { ...p, status: "active" as const, previousSlugs: [] }
    await ProductModel.findOneAndUpdate({ slug: p.slug }, doc, { upsert: true, new: true })
    console.log(`  ✓ product: ${p.slug}`)
  }

  for (const r of rentals) {
    const doc = { ...r, status: "active" as const, previousSlugs: [] }
    await RentalModel.findOneAndUpdate({ slug: r.slug }, doc, { upsert: true, new: true })
    console.log(`  ✓ rental: ${r.slug}`)
  }

  for (const s of services) {
    const doc = { ...s, status: "active" as const, previousSlugs: [] }
    await ServiceModel.findOneAndUpdate({ slug: s.slug }, doc, { upsert: true, new: true })
    console.log(`  ✓ service: ${s.slug}`)
  }

  console.log("\nSeed complete.")
  process.exit(0)
}

main()
