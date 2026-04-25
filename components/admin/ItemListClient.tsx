"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import ConfirmDialog from "./ConfirmDialog"
import AdminToast from "./AdminToast"
import { useToast } from "./useToast"
import type { ItemFormVariant } from "./ItemForm"

interface Row {
  _id: string
  name: string
  slug: string
  category?: string
  status?: string
  images?: { url: string; alt: string }[]
  price?: number
  pricePerDay?: number
  inStock?: boolean
  available?: boolean
  difficulty?: string
}

interface ItemListClientProps {
  variant: ItemFormVariant
  initialItems: Row[]
}

const apiBase: Record<ItemFormVariant, string> = {
  product: "/api/admin/products",
  rental:  "/api/admin/rentals",
  service: "/api/admin/services",
}

const newPath: Record<ItemFormVariant, string> = {
  product: "/admin/products/new",
  rental:  "/admin/rentals/new",
  service: "/admin/services/new",
}

const editPath: Record<ItemFormVariant, (id: string) => string> = {
  product: (id) => `/admin/products/${id}`,
  rental:  (id) => `/admin/rentals/${id}`,
  service: (id) => `/admin/services/${id}`,
}

const statusColors: Record<string, string> = {
  active:   "bg-green-100 text-green-800",
  draft:    "bg-yellow-100 text-yellow-800",
  archived: "bg-gray-100 text-gray-500",
}

function metaLabel(variant: ItemFormVariant, item: Row) {
  if (variant === "product") return item.price != null ? `₹${item.price.toLocaleString()}` : "—"
  if (variant === "rental") return item.pricePerDay != null ? `₹${item.pricePerDay}/day` : "—"
  return item.difficulty ?? "—"
}

export default function ItemListClient({ variant, initialItems }: ItemListClientProps) {
  const router = useRouter()
  const { toast, showToast } = useToast()
  const [items, setItems] = useState<Row[]>(initialItems)
  const [deleteTarget, setDeleteTarget] = useState<Row | null>(null)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`${apiBase[variant]}/${deleteTarget._id}`, { method: "DELETE" })
      if (!res.ok) {
        const data = await res.json()
        showToast(data.error ?? "Delete failed", "error")
      } else {
        setItems(prev => prev.filter(i => i._id !== deleteTarget._id))
        showToast("Deleted successfully", "success")
        router.refresh()
      }
    } catch {
      showToast("Network error — please try again", "error")
    } finally {
      setDeleting(false)
      setDeleteTarget(null)
    }
  }

  const label = variant.charAt(0).toUpperCase() + variant.slice(1)

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-bark">{label}s</h1>
          <p className="text-sm text-gray-500 mt-0.5">{items.length} item{items.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href={newPath[variant]}
              className="px-4 py-2 bg-forest text-white text-sm font-medium rounded-lg
                         hover:bg-forest-light transition-colors">
          + New {label}
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <p className="text-gray-400 text-sm">No {variant}s yet.</p>
          <Link href={newPath[variant]} className="text-forest text-sm font-medium mt-2 inline-block hover:underline">
            Create your first {variant} →
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50/60">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide w-12"></th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Name</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide hidden sm:table-cell">Category</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide hidden md:table-cell">
                  {variant === "product" ? "Price" : variant === "rental" ? "Rate" : "Difficulty"}
                </th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                <th className="px-4 py-3 w-24"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {items.map(item => (
                <tr key={item._id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-sand-light shrink-0">
                      {item.images?.[0] ? (
                        <Image src={item.images[0].url} alt={item.images[0].alt || item.name}
                               fill className="object-cover" sizes="36px" />
                      ) : (
                        <div className="w-full h-full bg-sand/40" />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-bark leading-tight">{item.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{item.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">{item.category ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{metaLabel(variant, item)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium
                                     ${statusColors[item.status ?? "active"] ?? statusColors.active}`}>
                      {item.status ?? "active"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <Link href={editPath[variant](item._id)}
                            className="text-xs text-forest hover:underline font-medium">Edit</Link>
                      <button onClick={() => setDeleteTarget(item)}
                              className="text-xs text-red-400 hover:text-red-600 font-medium">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        message={`Delete "${deleteTarget?.name}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />

      {toast && <AdminToast message={toast.message} type={toast.type} />}
    </>
  )
}
