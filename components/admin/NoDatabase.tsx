export default function NoDatabase() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mb-4 text-2xl">!</div>
      <h2 className="text-lg font-semibold text-bark mb-2">Database not connected</h2>
      <p className="text-sm text-gray-500 max-w-sm">
        Add your <code className="bg-gray-100 px-1 rounded">MONGODB_URI</code> to{" "}
        <code className="bg-gray-100 px-1 rounded">.env.local</code> and restart the server.
      </p>
    </div>
  )
}
