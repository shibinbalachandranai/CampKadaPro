import bcrypt from "bcryptjs"
import { config } from "dotenv"

config({ path: ".env.local" })

const password = process.argv[2]
if (!password) {
  console.error("Usage: npx tsx scripts/verify-admin-login.ts <password>")
  process.exit(1)
}

const hash = process.env.ADMIN_PASSWORD_HASH
if (!hash) {
  console.error("✗ ADMIN_PASSWORD_HASH is not set in .env.local")
  process.exit(1)
}

const match = await bcrypt.compare(password, hash)
if (match) {
  console.log("✓ Credentials valid — safe to deploy")
  process.exit(0)
} else {
  console.error("✗ Hash mismatch — update ADMIN_PASSWORD_HASH before deploying")
  process.exit(1)
}
