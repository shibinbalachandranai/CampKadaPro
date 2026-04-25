"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import AdminToast from "./AdminToast"
import { useToast } from "./useToast"
import { PRODUCT_CATEGORIES } from "@/lib/constants/categories"
import type { FeaturedCategory } from "@/lib/models/SiteConfig"

interface Props {
  initialFeatured:           FeaturedCategory[]
  initialProductCategories:  string[]
  initialRentalCategories:   string[]
  initialServiceCategories:  string[]
}

const labelCls = "block text-xs font-medium text-bark/70 uppercase tracking-wide mb-1"
const inputCls = "w-full border border-sand rounded-lg px-3 py-2 text-sm text-bark outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 transition-colors"

type Tab = "featured" | "categories"

function CategoryListEditor({
  label, items, onChange,
}: { label: string; items: string[]; onChange: (v: string[]) => void }) {
  const [draft, setDraft] = useState("")

  function add() {
    const val = draft.trim()
    if (!val || items.includes(val)) return
    onChange([...items, val])
    setDraft("")
  }

  function remove(i: number) { onChange(items.filter((_, idx) => idx !== i)) }

  function moveUp(i: number) {
    if (i === 0) return
    const next = [...items];[next[i - 1], next[i]] = [next[i], next[i - 1]]; onChange(next)
  }

  function moveDown(i: number) {
    if (i === items.length - 1) return
    const next = [...items];[next[i], next[i + 1]] = [next[i + 1], next[i]]; onChange(next)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <h3 className="text-sm font-semibold text-bark mb-4">{label}</h3>
      <div className="flex flex-col gap-1 mb-4">
        {items.map((cat, i) => (
          <div key={i} className="flex items-center gap-2 rounded-lg border border-sand px-3 py-2 bg-gray-50/50">
            <span className="flex-1 text-sm text-bark">{cat}</span>
            <button onClick={() => moveUp(i)}   disabled={i === 0}              className="p-0.5 text-bark/40 hover:text-bark disabled:opacity-20">▲</button>
            <button onClick={() => moveDown(i)} disabled={i === items.length-1} className="p-0.5 text-bark/40 hover:text-bark disabled:opacity-20">▼</button>
            <button onClick={() => remove(i)}   className="p-0.5 text-red-400 hover:text-red-600 ml-1">✕</button>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-gray-400 py-2">No categories yet.</p>}
      </div>
      <div className="flex gap-2">
        <input value={draft} onChange={e => setDraft(e.target.value)}
               onKeyDown={e => e.key === "Enter" && (e.preventDefault(), add())}
               placeholder="New category name…"
               className={`${inputCls} flex-1`} />
        <button onClick={add}
                className="px-4 py-2 bg-forest text-white text-sm font-medium rounded-lg hover:bg-forest-light transition-colors">
          Add
        </button>
      </div>
    </div>
  )
}

export default function SiteConfigClient({
  initialFeatured,
  initialProductCategories,
  initialRentalCategories,
  initialServiceCategories,
}: Props) {
  const router = useRouter()
  const { toast, showToast } = useToast()
  const [tab, setTab] = useState<Tab>("featured")

  const [items, setItems] = useState<FeaturedCategory[]>(
    initialFeatured.map((f, i) => ({ ...f, order: i }))
  )
  const [productCats,  setProductCats]  = useState(initialProductCategories)
  const [rentalCats,   setRentalCats]   = useState(initialRentalCategories)
  const [serviceCats,  setServiceCats]  = useState(initialServiceCategories)
  const [loading, setLoading] = useState(false)

  function update(index: number, field: keyof FeaturedCategory, value: string | number) {
    setItems(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item))
  }

  function addCard() {
    setItems(prev => [...prev, { title: "", subtitle: "", image: "", category: "", order: prev.length }])
  }

  function removeCard(index: number) {
    setItems(prev => prev.filter((_, i) => i !== index).map((item, i) => ({ ...item, order: i })))
  }

  function moveCard(index: number, dir: -1 | 1) {
    setItems(prev => {
      const next = [...prev]
      const swap = index + dir
      if (swap < 0 || swap >= next.length) return prev
      ;[next[index], next[swap]] = [next[swap], next[index]]
      return next.map((item, i) => ({ ...item, order: i }))
    })
  }

  async function handleSave() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/site-config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          featuredCategories: items,
          productCategories:  productCats,
          rentalCategories:   rentalCats,
          serviceCategories:  serviceCats,
        }),
      })
      if (!res.ok) {
        showToast("Save failed", "error")
      } else {
        showToast("Saved successfully", "success")
        router.refresh()
      }
    } catch {
      showToast("Network error — please try again", "error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-bark">Site Config</h1>
        <button onClick={handleSave} disabled={loading}
                className="px-5 py-2 bg-forest text-white text-sm font-medium rounded-lg hover:bg-forest-light disabled:opacity-50 transition-colors">
          {loading ? "Saving…" : "Save Changes"}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-gray-200">
        {([["featured", "Homepage Cards"], ["categories", "Categories"]] as [Tab, string][]).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
                  className={`px-4 py-2 text-sm font-medium transition-colors relative
                    ${tab === key ? "text-forest border-b-2 border-forest -mb-px" : "text-gray-500 hover:text-bark"}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Featured Cards tab */}
      {tab === "featured" && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-gray-500 -mt-2 mb-1">These cards appear in the &quot;Our Top Products&quot; section on the homepage.</p>
          {items.map((item, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-bark/50 uppercase tracking-wide">Card {i + 1}</span>
                <div className="flex items-center gap-1">
                  <button onClick={() => moveCard(i, -1)} disabled={i === 0}              className="p-1 text-bark/40 hover:text-bark disabled:opacity-20">▲</button>
                  <button onClick={() => moveCard(i,  1)} disabled={i === items.length-1} className="p-1 text-bark/40 hover:text-bark disabled:opacity-20">▼</button>
                  <button onClick={() => removeCard(i)}   className="p-1 text-red-400 hover:text-red-600 ml-1">✕</button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Title *</label>
                  <input value={item.title} onChange={e => update(i, "title", e.target.value)}
                         placeholder="e.g. Camping Tents" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Subtitle</label>
                  <input value={item.subtitle} onChange={e => update(i, "subtitle", e.target.value)}
                         placeholder="e.g. Durable & Comfortable" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Links to Category</label>
                  <select value={item.category} onChange={e => update(i, "category", e.target.value)}
                          className={inputCls}>
                    <option value="">All Products</option>
                    {productCats.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Image URL</label>
                  <input value={item.image} onChange={e => update(i, "image", e.target.value)}
                         placeholder="/images/home/camp_tents.png" className={inputCls} />
                </div>
              </div>
              {item.image && (
                <div className="mt-3 relative h-24 w-36 rounded-lg overflow-hidden bg-sand-light">
                  <Image src={item.image} alt={item.title} fill className="object-cover" sizes="144px" />
                </div>
              )}
              <p className="text-xs text-gray-400 mt-3">
                Links to: <span className="text-forest font-medium">
                  {item.category ? `/shop?category=${encodeURIComponent(item.category)}` : "/shop"}
                </span>
              </p>
            </div>
          ))}
          <button onClick={addCard} className="text-sm text-forest hover:text-forest-light font-medium">
            + Add card
          </button>
        </div>
      )}

      {/* Categories tab */}
      {tab === "categories" && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-gray-500 -mt-2 mb-1">
            Categories are used when adding products, rentals, and services. Changes take effect immediately after saving.
          </p>
          <CategoryListEditor label="Product Categories"  items={productCats}  onChange={setProductCats} />
          <CategoryListEditor label="Rental Categories"   items={rentalCats}   onChange={setRentalCats} />
          <CategoryListEditor label="Service Categories"  items={serviceCats}  onChange={setServiceCats} />
        </div>
      )}

      {toast && <AdminToast message={toast.message} type={toast.type} />}
    </div>
  )
}
