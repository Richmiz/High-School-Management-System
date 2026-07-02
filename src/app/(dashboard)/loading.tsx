import { Skeleton } from "@/components/ui/skeleton";

const Loading = () => {
  return (
    <div className="w-full p-4 flex flex-col gap-8">
      {/* Top Cards Skeleton */}
      <div className="flex gap-4 justify-between flex-wrap">
        <Skeleton className="h-32 w-full md:w-[48%] lg:w-[23%] rounded-2xl" />
        <Skeleton className="h-32 w-full md:w-[48%] lg:w-[23%] rounded-2xl" />
        <Skeleton className="h-32 w-full md:w-[48%] lg:w-[23%] rounded-2xl" />
        <Skeleton className="h-32 w-full md:w-[48%] lg:w-[23%] rounded-2xl" />
      </div>

      {/* Middle Charts Skeleton */}
      <div className="flex gap-4 flex-col lg:flex-row h-[450px]">
        {/* Count Chart */}
        <div className="w-full lg:w-1/3 h-full">
          <Skeleton className="w-full h-full rounded-xl" />
        </div>
        {/* Attendance Chart */}
        <div className="w-full lg:w-2/3 h-full">
          <Skeleton className="w-full h-full rounded-xl" />
        </div>
      </div>

      {/* Bottom Chart Skeleton */}
      <div className="w-full h-[300px]">
        <Skeleton className="w-full h-full rounded-xl" />
      </div>
    </div>
  );
};

export default Loading;
