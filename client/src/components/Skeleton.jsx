export function SkeletonBlock({ className = 'h-6 w-full' }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200/80 ${className}`} />;
}

export function PageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <SkeletonBlock className="h-10 w-72" />
      <SkeletonBlock className="h-5 w-full max-w-2xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-xl border border-slate-200 p-6 space-y-3">
            <SkeletonBlock className="h-6 w-3/4" />
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-5/6" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--smile-line)] bg-[var(--smile-surface)] p-8 text-center">
      <h3 className="text-lg font-bold mb-2">{title}</h3>
      {description && <p className="text-sm text-[var(--smile-soft)] max-w-md mx-auto mb-4">{description}</p>}
      {action}
    </div>
  );
}
