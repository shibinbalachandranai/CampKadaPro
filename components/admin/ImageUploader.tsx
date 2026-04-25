"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import type { ImageAsset } from "@/types"

interface ImageUploaderProps {
  value: ImageAsset[]
  onChange: (assets: ImageAsset[]) => void
}

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif"]
const MAX_MB   = 5

export default function ImageUploader({ value, onChange }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError]         = useState("")

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setError("")

    for (const file of Array.from(files)) {
      if (!ALLOWED.includes(file.type)) {
        setError(`${file.name}: unsupported type. Use JPEG, PNG, WebP or AVIF.`)
        continue
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        setError(`${file.name}: exceeds ${MAX_MB} MB limit.`)
        continue
      }

      setUploading(true)
      try {
        const fd = new FormData()
        fd.append("file", file)
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd })
        if (!res.ok) {
          const data = await res.json()
          setError(data.error ?? "Upload failed")
        } else {
          const asset: ImageAsset = await res.json()
          onChange([...value, asset])
        }
      } catch {
        setError("Upload failed — check your connection.")
      } finally {
        setUploading(false)
      }
    }
  }

  function remove(index: number) {
    onChange(value.filter((_, i) => i !== index))
  }

  function moveUp(index: number) {
    if (index === 0) return
    const next = [...value]
    ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
    onChange(next)
  }

  function moveDown(index: number) {
    if (index === value.length - 1) return
    const next = [...value]
    ;[next[index], next[index + 1]] = [next[index + 1], next[index]]
    onChange(next)
  }

  function updateAlt(index: number, alt: string) {
    const next = [...value]
    next[index] = { ...next[index], alt }
    onChange(next)
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Upload area */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); handleFiles(e.dataTransfer.files) }}
        className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed
                   border-sand py-8 text-sm text-bark/50 hover:border-forest hover:text-forest
                   transition-colors cursor-pointer"
      >
        {uploading ? (
          <span>Uploading…</span>
        ) : (
          <>
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            <span>Click or drag images here</span>
            <span className="text-xs">JPEG · PNG · WebP · AVIF · max {MAX_MB} MB</span>
          </>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED.join(",")}
        multiple
        className="hidden"
        onChange={e => handleFiles(e.target.files)}
      />

      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* Preview grid */}
      {value.length > 0 && (
        <div className="flex flex-col gap-2">
          {value.map((asset, i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl border border-sand bg-white p-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-sand-light">
                <Image src={asset.url} alt={asset.alt || "image"} fill className="object-cover" sizes="56px" />
              </div>

              <div className="flex flex-1 flex-col gap-1 min-w-0">
                {i === 0 && (
                  <span className="text-xs font-medium text-forest">Thumbnail</span>
                )}
                <input
                  type="text"
                  value={asset.alt}
                  onChange={e => updateAlt(i, e.target.value)}
                  placeholder="Alt text…"
                  className="text-xs border border-sand rounded px-2 py-1 outline-none focus:border-forest"
                />
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button type="button" onClick={() => moveUp(i)} disabled={i === 0}
                        className="p-1 text-bark/40 hover:text-bark disabled:opacity-20 transition-colors"
                        title="Move up">▲</button>
                <button type="button" onClick={() => moveDown(i)} disabled={i === value.length - 1}
                        className="p-1 text-bark/40 hover:text-bark disabled:opacity-20 transition-colors"
                        title="Move down">▼</button>
                <button type="button" onClick={() => remove(i)}
                        className="p-1 text-red-400 hover:text-red-600 transition-colors"
                        title="Remove">✕</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
