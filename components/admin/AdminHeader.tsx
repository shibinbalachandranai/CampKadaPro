import { signOut } from "@/lib/auth"

interface AdminHeaderProps {
  email: string
  breadcrumbs?: { label: string; href?: string }[]
}

export default function AdminHeader({ email, breadcrumbs }: AdminHeaderProps) {
  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        {breadcrumbs && breadcrumbs.length > 0
          ? breadcrumbs.map((crumb, i) => (
              <span key={i} className="flex items-center gap-2">
                {i > 0 && <span className="text-gray-300">/</span>}
                {crumb.href ? (
                  <a href={crumb.href} className="hover:text-bark transition-colors">
                    {crumb.label}
                  </a>
                ) : (
                  <span className="text-bark font-medium">{crumb.label}</span>
                )}
              </span>
            ))
          : null}
      </div>

      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-400 hidden sm:block">{email}</span>
        <form
          action={async () => {
            "use server"
            await signOut({ redirectTo: "/admin/login" })
          }}
        >
          <button
            type="submit"
            className="text-sm text-bark hover:text-forest font-medium transition-colors"
          >
            Sign out
          </button>
        </form>
      </div>
    </header>
  )
}
