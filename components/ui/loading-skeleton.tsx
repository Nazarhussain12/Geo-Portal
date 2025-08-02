import type React from "react"
import { cn } from "@/lib/utils"

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Skeleton({ className, ...props }: SkeletonProps) {
  return <div className={cn("animate-pulse rounded-md bg-slate-100 dark:bg-slate-800", className)} {...props} />
}

export function MapSkeleton() {
  return (
    <div className="w-full h-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded-lg flex items-center justify-center">
      <div className="text-slate-400 dark:text-slate-600">Loading map...</div>
    </div>
  )
}

export function DatasetCardSkeleton() {
  return (
    <div className="border rounded-lg p-4 space-y-3">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-2/3" />
      <div className="flex justify-between items-center">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-8 w-20" />
      </div>
    </div>
  )
}
