'use client'

import { useState, useCallback } from 'react'
import { toast } from 'sonner'
import { Send, CheckCircle2, Clock, Plus } from 'lucide-react'
import type { TenderStatus } from '@prisma/client'

interface InvitedVendor {
  id: string
  name: string
  email: string
  responseToken: string
  invitedAt: Date | null
  hasBid: boolean
}

interface VendorInvitePanelProps {
  tenderId: string
  tenderStatus: TenderStatus
  invitedVendors: InvitedVendor[]
}

export function VendorInvitePanel({
  tenderId,
  tenderStatus,
  invitedVendors,
}: VendorInvitePanelProps) {
  const [isSending, setIsSending] = useState(false)
  const [localVendors, setLocalVendors] = useState(invitedVendors)

  const handleSendAll = useCallback(async () => {
    setIsSending(true)
    try {
      const res = await fetch(`/api/tenders/${tenderId}/send-emails`, {
        method: 'POST',
      })
      if (res.ok) {
        toast.success('Invitation emails sent to all vendors.')
        setLocalVendors((prev) =>
          prev.map((v) => ({ ...v, invitedAt: v.invitedAt ?? new Date() })),
        )
      } else {
        toast.error('Failed to send emails. Please try again.')
      }
    } catch {
      toast.error('Something went wrong.')
    } finally {
      setIsSending(false)
    }
  }, [tenderId])

  const canInvite = tenderStatus === 'ACTIVE'

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Panel header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <div>
          <p className="text-sm font-semibold text-slate-800">
            {localVendors.length} vendor{localVendors.length !== 1 ? 's' : ''} invited
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {localVendors.filter((v) => v.hasBid).length} responded
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href={`/tenders/${tenderId}/invite`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-300 hover:border-slate-400 rounded-lg transition-all duration-150"
          >
            <Plus size={13} aria-hidden="true" />
            Add vendors
          </a>
          {canInvite && localVendors.length > 0 && (
            <button
              type="button"
              onClick={handleSendAll}
              disabled={isSending}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-primary-500 hover:bg-primary-hover disabled:opacity-60 rounded-lg transition-colors"
            >
              <Send size={13} aria-hidden="true" />
              {isSending ? 'Sending…' : 'Send all invitations'}
            </button>
          )}
        </div>
      </div>

      {/* Vendor list */}
      {localVendors.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center px-4">
          <p className="text-sm text-slate-500">No vendors added yet.</p>
          <p className="text-xs text-slate-400 mt-1">
            Add vendors from your database to invite them to bid.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100" aria-label="Invited vendors">
          {localVendors.map((vendor) => (
            <li
              key={vendor.id}
              className="flex items-center gap-3 px-5 py-3"
            >
              {vendor.hasBid ? (
                <CheckCircle2 size={16} className="text-green-500 flex-shrink-0" aria-label="Bid received" />
              ) : vendor.invitedAt ? (
                <Clock size={16} className="text-amber-500 flex-shrink-0" aria-label="Invitation sent" />
              ) : (
                <div className="w-4 h-4 rounded-full border-2 border-slate-300 flex-shrink-0" aria-label="Not yet invited" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{vendor.name}</p>
                <p className="text-xs text-slate-500 truncate">{vendor.email}</p>
              </div>
              <span className={`text-xs font-medium flex-shrink-0 px-2 py-0.5 rounded-full ${
                vendor.hasBid
                  ? 'bg-green-50 text-green-700'
                  : vendor.invitedAt
                  ? 'bg-amber-50 text-amber-600'
                  : 'bg-slate-100 text-slate-500'
              }`}>
                {vendor.hasBid ? 'Bid received' : vendor.invitedAt ? 'Invited' : 'Pending'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
