export function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-md3-lg bg-white shadow-e1">
      <div className="skeleton aspect-square w-full" />
      <div className="space-y-2 p-3">
        <div className="skeleton h-4 w-3/4 rounded-full" />
        <div className="skeleton h-3 w-full rounded-full" />
        <div className="skeleton h-3 w-1/2 rounded-full" />
        <div className="flex items-center justify-between pt-1">
          <div className="skeleton h-5 w-16 rounded-full" />
          <div className="skeleton h-8 w-20 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function SkeletonCategoryRow() {
  return (
    <div className="flex gap-3 overflow-hidden">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="min-w-[140px] overflow-hidden rounded-md3-lg bg-white shadow-e1">
          <div className="skeleton aspect-[4/3] w-full" />
          <div className="space-y-2 p-3">
            <div className="skeleton h-4 w-3/4 rounded-full" />
            <div className="skeleton h-3 w-1/2 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonLine({ width = 'w-32' }: { width?: string }) {
  return <div className={`skeleton h-4 ${width} rounded-full`} />;
}
