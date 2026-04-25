"use client"

import Link from "next/link"
import { cn } from "@/lib/utils"

interface CategoryTabsProps {
  categories: string[]
  active?: string
  basePath: string
}

export default function CategoryTabs({ categories, active, basePath }: CategoryTabsProps) {
  if (categories.length === 0) return null

  return (
    <div className="flex gap-2 flex-wrap">
      <Link
        href={basePath}
        className={cn(
          "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
          !active
            ? "bg-forest text-white"
            : "bg-sand/40 text-bark hover:bg-sand/70"
        )}
      >
        All
      </Link>
      {categories.map(cat => (
        <Link
          key={cat}
          href={`${basePath}?category=${encodeURIComponent(cat)}`}
          className={cn(
            "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
            active === cat
              ? "bg-forest text-white"
              : "bg-sand/40 text-bark hover:bg-sand/70"
          )}
        >
          {cat}
        </Link>
      ))}
    </div>
  )
}
