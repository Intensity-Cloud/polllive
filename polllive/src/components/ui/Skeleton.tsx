import clsx from "clsx";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={clsx(
        "relative overflow-hidden rounded-md bg-ink-900/6 dark:bg-white/8",
        className
      )}
    >
      <div className="animate-shimmer absolute inset-0" />
    </div>
  );
}

export function SkeletonDashboard() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Skeleton className="h-24" />
      <Skeleton className="h-24" />
      <Skeleton className="h-24" />
      <Skeleton className="col-span-full h-64" />
    </div>
  );
}
