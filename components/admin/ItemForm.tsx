"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import slugify from "slugify"
import ImageUploader from "./ImageUploader"
import AdminToast from "./AdminToast"
import { useToast } from "./useToast"
import { PRODUCT_CATEGORIES, RENTAL_CATEGORIES, SERVICE_CATEGORIES } from "@/lib/constants/categories"
import type { Product, Rental, Service, ImageAsset } from "@/types"

export type ItemFormVariant = "product" | "rental" | "service"
type ItemData = Partial<Product & Rental & Service>

interface ItemFormProps {
  variant: ItemFormVariant
  defaultValues?: ItemData
  itemId?: string
}

const apiBase: Record<ItemFormVariant, string> = {
  product: "/api/admin/products",
  rental:  "/api/admin/rentals",
  service: "/api/admin/services",
}

const backPath: Record<ItemFormVariant, string> = {
  product: "/admin/products",
  rental:  "/admin/rentals",
  service: "/admin/services",
}

const fallbackCategories = {
  product: [...PRODUCT_CATEGORIES] as string[],
  rental:  [...RENTAL_CATEGORIES]  as string[],
  service: [...SERVICE_CATEGORIES] as string[],
}

const configKey: Record<ItemFormVariant, string> = {
  product: "productCategories",
  rental:  "rentalCategories",
  service: "serviceCategories",
}

export default function ItemForm({ variant, defaultValues, itemId }: ItemFormProps) {
  const router = useRouter()
  const [categoryOptions, setCategoryOptions] = useState<string[]>(fallbackCategories[variant])

  useEffect(() => {
    fetch("/api/admin/site-config")
      .then(r => r.json())
      .then(data => {
        const cats = data[configKey[variant]]
        if (Array.isArray(cats) && cats.length > 0) setCategoryOptions(cats)
      })
      .catch(() => {})
  }, [variant])
  const { toast, showToast } = useToast()
  const isEditing = Boolean(itemId)

  // Shared fields
  const [name,        setName]        = useState(defaultValues?.name        ?? "")
  const [slug,        setSlug]        = useState(defaultValues?.slug        ?? "")
  const [description, setDescription] = useState(defaultValues?.description ?? "")
  const [category,    setCategory]    = useState(defaultValues?.category    ?? "")
  const [tags,        setTags]        = useState((defaultValues?.tags ?? []).join(", "))
  const [images,      setImages]      = useState<ImageAsset[]>(defaultValues?.images ?? [])
  const [status,      setStatus]      = useState<"active"|"draft"|"archived">(defaultValues?.status ?? "active")

  // Product-specific
  const [price,   setPrice]   = useState(String(defaultValues?.price   ?? ""))
  const [inStock, setInStock] = useState(defaultValues?.inStock ?? true)

  // Rental-specific
  const [pricePerDay, setPricePerDay] = useState(String(defaultValues?.pricePerDay ?? ""))
  const [available,   setAvailable]   = useState(defaultValues?.available ?? true)

  // Service-specific
  const [difficulty,   setDifficulty]   = useState(defaultValues?.difficulty   ?? "beginner")
  const [duration,     setDuration]     = useState(defaultValues?.duration     ?? "")
  const [servicePrice, setServicePrice] = useState(String(defaultValues?.price ?? ""))
  const [maxGroupSize, setMaxGroupSize] = useState(String(defaultValues?.maxGroupSize ?? ""))
  const [highlights,   setHighlights]   = useState<string[]>(defaultValues?.highlights ?? [""])

  const [loading,  setLoading]  = useState(false)
  const [errors,   setErrors]   = useState<Record<string, string[]>>({})

  // Auto-generate slug from name (only when creating and slug is empty)
  function handleNameBlur() {
    if (!isEditing && !slug && name) {
      setSlug(slugify(name, { lower: true, strict: true }))
    }
  }

  function addHighlight()  { setHighlights(h => [...h, ""]) }
  function removeHighlight(i: number) { setHighlights(h => h.filter((_, idx) => idx !== i)) }
  function updateHighlight(i: number, val: string) {
    setHighlights(h => h.map((v, idx) => idx === i ? val : v))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setErrors({})

    const tagsArr = tags.split(",").map(t => t.trim()).filter(Boolean)

    let body: Record<string, unknown> = {
      name, slug, description, category, tags: tagsArr, images, status,
    }

    if (variant === "product") {
      body = { ...body, price: Number(price), inStock }
    } else if (variant === "rental") {
      body = { ...body, pricePerDay: Number(pricePerDay), available }
    } else {
      body = {
        ...body,
        difficulty,
        duration,
        price: servicePrice ? Number(servicePrice) : undefined,
        maxGroupSize: maxGroupSize ? Number(maxGroupSize) : undefined,
        highlights: highlights.filter(Boolean),
      }
    }

    const url    = isEditing ? `${apiBase[variant]}/${itemId}` : apiBase[variant]
    const method = isEditing ? "PATCH" : "POST"

    try {
      const res  = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await res.json()

      if (!res.ok) {
        if (data.errors?.fieldErrors) setErrors(data.errors.fieldErrors)
        showToast(data.error ?? "Failed to save", "error")
      } else {
        showToast(isEditing ? "Saved successfully" : "Created successfully", "success")
        setTimeout(() => router.push(backPath[variant]), 800)
      }
    } catch {
      showToast("Network error — please try again", "error")
    } finally {
      setLoading(false)
    }
  }

  const labelCls = "block text-xs font-medium text-bark/70 uppercase tracking-wide mb-1"
  const inputCls = "w-full border border-sand rounded-lg px-3 py-2 text-sm text-bark outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 transition-colors"
  const errCls   = "text-xs text-red-500 mt-1"

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-2xl">
      {/* Name + Slug */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Name *</label>
          <input value={name} onChange={e => setName(e.target.value)} onBlur={handleNameBlur}
                 required className={inputCls} />
          {errors.name && <p className={errCls}>{errors.name[0]}</p>}
        </div>
        <div>
          <label className={labelCls}>Slug *</label>
          <input value={slug} onChange={e => !isEditing && setSlug(e.target.value)}
                 readOnly={isEditing} required
                 className={`${inputCls} ${isEditing ? "bg-gray-50 text-bark/50 cursor-not-allowed" : ""}`} />
          {isEditing && <p className="text-xs text-bark/40 mt-1">Slug cannot be changed after creation</p>}
          {errors.slug && <p className={errCls}>{errors.slug[0]}</p>}
        </div>
      </div>

      {/* Description */}
      <div>
        <label className={labelCls}>Description *</label>
        <textarea value={description} onChange={e => setDescription(e.target.value)}
                  required rows={4} className={`${inputCls} resize-none`} />
        {errors.description && <p className={errCls}>{errors.description[0]}</p>}
      </div>

      {/* Variant-specific fields */}
      {variant === "product" && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Price (₹) *</label>
            <input type="number" min="0" value={price} onChange={e => setPrice(e.target.value)}
                   required className={inputCls} />
            {errors.price && <p className={errCls}>{errors.price[0]}</p>}
          </div>
          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={inStock} onChange={e => setInStock(e.target.checked)}
                     className="w-4 h-4 accent-forest" />
              <span className="text-sm text-bark">In Stock</span>
            </label>
          </div>
        </div>
      )}

      {variant === "rental" && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Price per Day (₹) *</label>
            <input type="number" min="0" value={pricePerDay} onChange={e => setPricePerDay(e.target.value)}
                   required className={inputCls} />
            {errors.pricePerDay && <p className={errCls}>{errors.pricePerDay[0]}</p>}
          </div>
          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={available} onChange={e => setAvailable(e.target.checked)}
                     className="w-4 h-4 accent-forest" />
              <span className="text-sm text-bark">Available</span>
            </label>
          </div>
        </div>
      )}

      {variant === "service" && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Difficulty *</label>
              <select value={difficulty} onChange={e => setDifficulty(e.target.value as typeof difficulty)}
                      className={inputCls}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Duration *</label>
              <input value={duration} onChange={e => setDuration(e.target.value)}
                     placeholder="e.g. 3 days / 2 nights" required className={inputCls} />
              {errors.duration && <p className={errCls}>{errors.duration[0]}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Price (₹)</label>
              <input type="number" min="0" value={servicePrice} onChange={e => setServicePrice(e.target.value)}
                     className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Max Group Size</label>
              <input type="number" min="1" value={maxGroupSize} onChange={e => setMaxGroupSize(e.target.value)}
                     className={inputCls} />
            </div>
          </div>

          <div>
            <label className={labelCls}>Highlights</label>
            <div className="flex flex-col gap-2">
              {highlights.map((h, i) => (
                <div key={i} className="flex gap-2">
                  <input value={h} onChange={e => updateHighlight(i, e.target.value)}
                         placeholder={`Highlight ${i + 1}`} className={`${inputCls} flex-1`} />
                  <button type="button" onClick={() => removeHighlight(i)}
                          className="text-red-400 hover:text-red-600 px-2 text-sm">✕</button>
                </div>
              ))}
              <button type="button" onClick={addHighlight}
                      className="text-sm text-forest hover:text-forest-light font-medium self-start">
                + Add highlight
              </button>
            </div>
          </div>
        </>
      )}

      {/* Category + Tags */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Category *</label>
          <select value={category} onChange={e => setCategory(e.target.value)}
                  required className={inputCls}>
            <option value="">Select a category</option>
            {categoryOptions.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {errors.category && <p className={errCls}>{errors.category[0]}</p>}
        </div>
        <div>
          <label className={labelCls}>Tags</label>
          <input value={tags} onChange={e => setTags(e.target.value)}
                 placeholder="comma, separated, tags" className={inputCls} />
        </div>
      </div>

      {/* Status */}
      <div>
        <label className={labelCls}>Status</label>
        <select value={status} onChange={e => setStatus(e.target.value as typeof status)}
                className={inputCls}>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Images */}
      <div>
        <label className={labelCls}>Images</label>
        <ImageUploader value={images} onChange={setImages} />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={loading}
                className="px-6 py-2.5 bg-forest text-white text-sm font-medium rounded-lg
                           hover:bg-forest-light disabled:opacity-50 transition-colors">
          {loading ? "Saving…" : isEditing ? "Save Changes" : `Create ${variant.charAt(0).toUpperCase() + variant.slice(1)}`}
        </button>
        <button type="button" onClick={() => router.push(backPath[variant])}
                className="px-6 py-2.5 border border-sand text-sm font-medium text-bark rounded-lg
                           hover:bg-sand/20 transition-colors">
          Cancel
        </button>
      </div>

      {toast && <AdminToast message={toast.message} type={toast.type} />}
    </form>
  )
}
