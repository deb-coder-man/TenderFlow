import { CheckCircle2 } from 'lucide-react'

interface BidConfirmationProps {
  tenderTitle: string
  quotedPrice: number
  vendorName?: string
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount)
}

export function BidConfirmation({
  tenderTitle,
  quotedPrice,
  vendorName,
}: BidConfirmationProps) {
  return (
    <div className="flex flex-col items-center text-center py-8 px-4 animate-fade-in">
      {/* Success icon */}
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-5">
        <CheckCircle2 size={32} className="text-green-600" aria-hidden="true" />
      </div>

      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Your bid has been received
      </h2>

      {vendorName && (
        <p className="text-sm text-slate-500 mb-1">
          Submitted on behalf of <span className="font-medium text-slate-700">{vendorName}</span>
        </p>
      )}

      <p className="text-sm text-slate-500 mb-6 max-w-xs leading-relaxed">
        Thank you for submitting your bid for{' '}
        <span className="font-semibold text-slate-800">{tenderTitle}</span>.
        No further action is required.
      </p>

      {/* Price confirmation card */}
      <div className="w-full max-w-xs bg-slate-50 rounded-xl border border-slate-200 p-4 mb-6">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
          Your quoted price
        </p>
        <p className="text-2xl font-bold text-slate-900 tabular-nums">
          {formatCurrency(quotedPrice)}
        </p>
      </div>

      {/* Reassurance notice */}
      <div className="flex items-start gap-2.5 text-left p-3 bg-teal-50 rounded-xl border border-teal-100 max-w-xs w-full">
        <CheckCircle2 size={16} className="text-teal-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-teal-700 leading-relaxed">
          The buyer has been notified and will review all submitted bids before making a decision.
          You may be contacted directly if further information is needed.
        </p>
      </div>

      <p className="text-xs text-slate-400 mt-8">
        You can safely close this page.
      </p>
    </div>
  )
}
