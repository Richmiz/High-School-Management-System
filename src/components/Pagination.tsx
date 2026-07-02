"use client";

import { ITEM_PER_PAGE } from "@/lib/settings";
import { useRouter } from "next/navigation";

const Pagination = ({ page, count }: { page: number; count: number }) => {
  const router = useRouter();

  const hasPrev = ITEM_PER_PAGE * (page - 1) > 0;
  const hasNext = ITEM_PER_PAGE * (page - 1) + ITEM_PER_PAGE < count;

  const changePage = (newPage: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set("page", newPage.toString());
    router.push(`${window.location.pathname}?${params}`);
  };

  const start = (page - 1) * ITEM_PER_PAGE + 1;
  const end = Math.min(page * ITEM_PER_PAGE, count);

  return (
    <div className="p-4 flex items-center justify-between text-gray-500">
      <div className="flex items-center gap-2 text-sm text-gray-600">
        Showing <span className="font-semibold">{Math.min(start, count)}</span>{" "}
        to <span className="font-semibold">{end}</span> of{" "}
        <span className="font-semibold">{count}</span> entries
      </div>
      <div className="flex items-center gap-2 text-sm">
        <button
          disabled={!hasPrev}
          className="py-2 px-4 rounded-md bg-slate-200 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          onClick={() => changePage(page - 1)}
        >
          Prev
        </button>
        <div className="flex gap-2 items-center text-sm">
          {Array.from(
            { length: Math.ceil(count / ITEM_PER_PAGE) },
            (_, index) => {
              const pageIndex = index + 1;
              return (
                <button
                  key={pageIndex}
                  className={`px-2 rounded-sm ${
                    page === pageIndex ? "bg-lamaSky" : ""
                  }`}
                  onClick={() => changePage(pageIndex)}
                >
                  {pageIndex}
                </button>
              );
            },
          )}
        </div>
        <button
          className="py-2 px-4 rounded-md bg-slate-200 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!hasNext}
          onClick={() => changePage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;
