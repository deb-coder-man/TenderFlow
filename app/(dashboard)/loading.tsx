/**
 * Skeleton loading state for the dashboard route group.
 * Shown by Next.js while the page RSC is streaming.
 * Mirrors the layout of the main dashboard page.
 */
export default function DashboardLoading() {
  return (
    <div className="space-y-8 animate-pulse" aria-label="Loading dashboard" aria-busy="true">
      {/* Page header skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-40 bg-slate-200 rounded-lg" />
          <div className="h-4 w-64 bg-slate-100 rounded" />
        </div>
        <div className="h-9 w-32 bg-slate-200 rounded-lg self-start sm:self-auto" />
      </div>

      {/* Stat card skeletons */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-32 bg-slate-100 rounded-xl border border-slate-200"
          />
        ))}
      </div>

      {/* Chart skeleton */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="space-y-1.5">
            <div className="h-4 w-44 bg-slate-200 rounded" />
            <div className="h-3 w-24 bg-slate-100 rounded" />
          </div>
          <div className="h-3 w-20 bg-slate-100 rounded" />
        </div>
        <div className="h-48 bg-slate-100 rounded-lg" />
      </div>

      {/* Quick actions skeleton */}
      <div className="space-y-3">
        <div className="h-4 w-28 bg-slate-200 rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-20 bg-slate-100 rounded-xl border border-slate-200"
            />
          ))}
        </div>
      </div>
    </div>
  )
}
