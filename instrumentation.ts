export async function register() {
  if (process.env.NODE_ENV === "development" && !process.env.MONGODB_URI) {
    const { MongoMemoryServer } = await import("mongodb-memory-server")
    const mongod = await MongoMemoryServer.create()
    process.env.MONGODB_URI = mongod.getUri("campkada")
    console.log("🍃 Local MongoDB ready:", process.env.MONGODB_URI)
  }
}
