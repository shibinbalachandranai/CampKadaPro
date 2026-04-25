"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const nav = [
  { href: "/admin",           label: "Dashboard",  icon: "▦" },
  { href: "/admin/products",  label: "Products",   icon: "◈" },
  { href: "/admin/rentals",   label: "Rentals",    icon: "◷" },
  { href: "/admin/services",  label: "Services",   icon: "◉" },
  { href: "/admin/enquiries",   label: "Enquiries",  icon: "◎" },
  { href: "/admin/site-config", label: "Site Config", icon: "⊞" },
]

export default function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-56 shrink-0 flex flex-col bg-[#1e1008] text-cream">
      <div className="px-5 py-5 border-b border-white/10">
        <span className="font-bold text-base tracking-tight">CampKada</span>
        <span className="ml-2 text-xs text-cream/40 font-normal">Admin</span>
      </div>

      <nav className="flex flex-col gap-0.5 p-3 flex-1">
        {nav.map(({ href, label, icon }) => {
          const isActive =
            href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(href)

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-white/10 text-white"
                  : "text-cream/60 hover:bg-white/5 hover:text-cream"
              )}
            >
              <span className="text-base leading-none opacity-70">{icon}</span>
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <p className="text-xs text-cream/30 px-3">CampKada © {new Date().getFullYear()}</p>
      </div>
    </aside>
  )
}
