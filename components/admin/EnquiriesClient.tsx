"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import StatusBadge from "./StatusBadge"
import AdminToast from "./AdminToast"
import { useToast } from "./useToast"

type EnquiryStatus = "new" | "contacted" | "resolved"
type EnquiryType   = "shop" | "rental" | "service" | "general"

interface Enquiry {
  _id: string
  name: string
  email: string
  phone?: string
  type: EnquiryType
  item?: string
  message?: string
  details?: Record<string, unknown>
  status: EnquiryStatus
  createdAt?: string
}

const TABS: Array<{ label: string; value: EnquiryStatus | "all" }> = [
  { label: "All",       value: "all" },
  { label: "New",       value: "new" },
  { label: "Contacted", value: "contacted" },
  { label: "Resolved",  value: "resolved" },
]

const TYPE_LABELS: Record<EnquiryType, string> = {
  shop:    "Shop",
  rental:  "Rental",
  service: "Service",
  general: "General",
}

function formatDate(iso?: string) {
  if (!iso) return "—"
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
}

export default function EnquiriesClient({ initialEnquiries }: { initialEnquiries: Enquiry[] }) {
  const router = useRouter()
  const { toast, showToast } = useToast()
  const [enquiries, setEnquiries] = useState(initialEnquiries)
  const [activeTab, setActiveTab] = useState<EnquiryStatus | "all">("all")
  const [selected, setSelected]   = useState<Enquiry | null>(null)
  const [updating, setUpdating]   = useState(false)

  const filtered = activeTab === "all" ? enquiries : enquiries.filter(e => e.status === activeTab)

  const counts: Record<string, number> = {
    all:       enquiries.length,
    new:       enquiries.filter(e => e.status === "new").length,
    contacted: enquiries.filter(e => e.status === "contacted").length,
    resolved:  enquiries.filter(e => e.status === "resolved").length,
  }

  async function updateStatus(id: string, status: EnquiryStatus) {
    setUpdating(true)
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) {
        showToast("Failed to update status", "error")
      } else {
        setEnquiries(prev => prev.map(e => e._id === id ? { ...e, status } : e))
        if (selected?._id === id) setSelected(prev => prev ? { ...prev, status } : null)
        showToast("Status updated", "success")
        router.refresh()
      }
    } catch {
      showToast("Network error", "error")
    } finally {
      setUpdating(false)
    }
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-bark">Enquiries</h1>
        <p className="text-sm text-gray-500 mt-0.5">{enquiries.length} total</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 border-b border-gray-200">
        {TABS.map(tab => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`px-4 py-2 text-sm font-medium transition-colors relative
              ${activeTab === tab.value
                ? "text-forest border-b-2 border-forest -mb-px"
                : "text-gray-500 hover:text-bark"}`}
          >
            {tab.label}
            {counts[tab.value] > 0 && (
              <span className={`ml-1.5 text-xs rounded-full px-1.5 py-0.5
                ${activeTab === tab.value ? "bg-forest/10 text-forest" : "bg-gray-100 text-gray-500"}`}>
                {counts[tab.value]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <p className="text-gray-400 text-sm">No enquiries{activeTab !== "all" ? ` with status "${activeTab}"` : ""}.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50/60">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Name</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide hidden sm:table-cell">Type</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide hidden md:table-cell">Item</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide hidden lg:table-cell">Date</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                <th className="px-4 py-3 w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(e => (
                <tr key={e._id}
                    className="hover:bg-gray-50/50 transition-colors cursor-pointer"
                    onClick={() => setSelected(e)}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-bark leading-tight">{e.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{e.email}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">
                    {TYPE_LABELS[e.type]}
                  </td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{e.item ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs hidden lg:table-cell">{formatDate(e.createdAt)}</td>
                  <td className="px-4 py-3" onClick={ev => ev.stopPropagation()}>
                    <StatusBadge status={e.status} />
                  </td>
                  <td className="px-4 py-3" onClick={ev => ev.stopPropagation()}>
                    <button onClick={() => setSelected(e)}
                            className="text-xs text-forest hover:underline font-medium">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Slide-over detail panel */}
      {selected && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div className="absolute inset-0 bg-black/30" onClick={() => setSelected(null)} />
          <div className="relative z-10 w-full max-w-md bg-white shadow-2xl flex flex-col h-full overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-bark">Enquiry Detail</h2>
              <button onClick={() => setSelected(null)}
                      className="text-gray-400 hover:text-bark transition-colors text-lg">✕</button>
            </div>

            <div className="px-6 py-5 flex flex-col gap-5 flex-1">
              {/* Contact info */}
              <section>
                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Contact</h3>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-gray-500">Name</dt>  <dd className="text-bark font-medium">{selected.name}</dd>
                  <dt className="text-gray-500">Email</dt> <dd><a href={`mailto:${selected.email}`} className="text-forest hover:underline">{selected.email}</a></dd>
                  {selected.phone && <>
                    <dt className="text-gray-500">Phone</dt>
                    <dd><a href={`tel:${selected.phone}`} className="text-forest hover:underline">{selected.phone}</a></dd>
                  </>}
                </dl>
              </section>

              {/* Enquiry info */}
              <section>
                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Enquiry</h3>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-gray-500">Type</dt>  <dd className="text-bark">{TYPE_LABELS[selected.type]}</dd>
                  {selected.item && <><dt className="text-gray-500">Item</dt><dd className="text-bark">{selected.item}</dd></>}
                  <dt className="text-gray-500">Date</dt>  <dd className="text-bark">{formatDate(selected.createdAt)}</dd>
                </dl>
              </section>

              {selected.message && (
                <section>
                  <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Message</h3>
                  <p className="text-sm text-bark bg-gray-50 rounded-lg p-3 whitespace-pre-wrap">{selected.message}</p>
                </section>
              )}

              {selected.details && Object.keys(selected.details).length > 0 && (
                <section>
                  <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Details</h3>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm bg-gray-50 rounded-lg p-3">
                    {Object.entries(selected.details).map(([k, v]) => (
                      <>
                        <dt key={`k-${k}`} className="text-gray-500 capitalize">{k}</dt>
                        <dd key={`v-${k}`} className="text-bark">{String(v)}</dd>
                      </>
                    ))}
                  </dl>
                </section>
              )}

              {/* Status update */}
              <section className="mt-auto pt-4 border-t border-gray-100">
                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Update Status</h3>
                <div className="flex gap-2">
                  {(["new", "contacted", "resolved"] as EnquiryStatus[]).map(s => (
                    <button
                      key={s}
                      disabled={updating || selected.status === s}
                      onClick={() => updateStatus(selected._id, s)}
                      className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg border transition-colors
                        ${selected.status === s
                          ? "bg-bark text-white border-bark cursor-default"
                          : "border-sand text-bark hover:bg-sand/20 disabled:opacity-50"}`}
                    >
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>
                <a href={`mailto:${selected.email}?subject=Re: Your CampKada enquiry`}
                   className="mt-3 block w-full text-center px-4 py-2 bg-forest text-white text-sm font-medium
                              rounded-lg hover:bg-forest-light transition-colors">
                  Reply via Email
                </a>
              </section>
            </div>
          </div>
        </div>
      )}

      {toast && <AdminToast message={toast.message} type={toast.type} />}
    </>
  )
}
