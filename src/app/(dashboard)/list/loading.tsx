import { Skeleton } from "@/components/ui/skeleton";

const Loading = () => {
  return (
    <div className="p-4 bg-white rounded-md flex flex-col gap-4 min-h-[calc(100vh-100px)]">
      {/* Top Bar Skeleton */}
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-32" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      </div>

      {/* Table Skeleton */}
      <div className="w-full mt-4 flex flex-col gap-4">
        {/* Header Row */}
        <div className="flex items-center justify-between py-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-6 w-24" />
          ))}
        </div>

        {/* Data Rows */}
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between py-2 border-b border-gray-100 last:border-none"
          >
            <Skeleton className="h-8 w-full" />
          </div>
        ))}
      </div>

      {/* Pagination Skeleton */}
      <div className="flex items-center justify-between p-4 mt-auto">
        <Skeleton className="h-8 w-24" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
        </div>
        <Skeleton className="h-8 w-24" />
      </div>
    </div>
  );
};

export default Loading;
