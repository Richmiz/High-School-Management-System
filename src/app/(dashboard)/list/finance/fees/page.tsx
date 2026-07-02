import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { auth } from "@clerk/nextjs/server";
import { Fee, Prisma } from "@prisma/client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type FeeList = Fee & {
  class: { name: string } | null;
  grade: { level: number } | null;
  _count: { studentFees: number };
};

const categoryLabels: Record<string, string> = {
  SCHOOL: "School Fee",
  CLASS: "Class Fee",
  PTA: "PTA Dues",
  CUSTOM: "Custom",
};

const categoryColors: Record<string, string> = {
  SCHOOL: "bg-blue-50 text-blue-700",
  CLASS: "bg-purple-50 text-purple-700",
  PTA: "bg-amber-50 text-amber-700",
  CUSTOM: "bg-gray-100 text-gray-700",
};

const FeeListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const columns = [
    {
      header: "Fee Title",
      accessor: "title",
    },
    {
      header: "Amount",
      accessor: "amount",
    },
    {
      header: "Category",
      accessor: "category",
      className: "hidden md:table-cell",
    },
    {
      header: "Due Date",
      accessor: "dueDate",
      className: "hidden md:table-cell",
    },
    {
      header: "Scope",
      accessor: "scope",
      className: "hidden lg:table-cell",
    },
    {
      header: "Students",
      accessor: "students",
      className: "hidden lg:table-cell",
    },
    ...(role === "admin"
      ? [
          {
            header: "Actions",
            accessor: "actions",
          },
        ]
      : []),
  ];

  const renderRow = (item: FeeList) => (
    <tr
      key={item.id}
      className="border-b border-gray-200 even:bg-gray-50 text-sm hover:bg-lamaPurpleLight"
    >
      <td className="p-4">
        <div className="flex flex-col">
          <h3 className="font-semibold">{item.title}</h3>
          <p className="text-xs text-gray-400 md:hidden">
            {categoryLabels[item.category] || item.category}
          </p>
        </div>
      </td>
      <td className="p-4 font-semibold">GH₵{item.amount.toFixed(2)}</td>
      <td className="hidden md:table-cell p-4">
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${categoryColors[item.category] || "bg-gray-100 text-gray-600"}`}
        >
          {categoryLabels[item.category] || item.category}
        </span>
      </td>
      <td className="hidden md:table-cell p-4 text-sm text-gray-600">
        {new Date(item.dueDate).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}
      </td>
      <td className="hidden lg:table-cell p-4 text-sm text-gray-500">
        {item.grade
          ? `Grade ${item.grade.level}`
          : item.class
            ? item.class.name
            : "All"}
      </td>
      <td className="hidden lg:table-cell p-4 text-sm text-gray-500">
        {item._count.studentFees}
      </td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          {role === "admin" && (
            <>
              <FormContainer table="fee" type="update" data={item} />
              <FormContainer table="fee" type="delete" id={item.id} />
            </>
          )}
        </div>
      </td>
    </tr>
  );

  const { page, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;

  const query: Prisma.FeeWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "search":
            query.title = { contains: value, mode: "insensitive" };
            break;
          case "category":
            query.category = value as any;
            break;
          default:
            break;
        }
      }
    }
  }

  const [data, count] = await prisma.$transaction([
    prisma.fee.findMany({
      where: query,
      include: {
        class: { select: { name: true } },
        grade: { select: { level: true } },
        _count: { select: { studentFees: true } },
      },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
      orderBy: { createdAt: "desc" },
    }),
    prisma.fee.count({ where: query }),
  ]);

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      {/* TOP */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Link
            href="/list/finance"
            className="flex items-center w-8 h-8 justify-center bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </Link>
          <h1 className="hidden md:block text-lg font-semibold">
            Fee Management
          </h1>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-4 self-end">
            {role === "admin" && (
              <FormContainer table="fee" type="create" />
            )}
          </div>
        </div>
      </div>
      {/* LIST */}
      <Table columns={columns} renderRow={renderRow} data={data} />
      {/* PAGINATION */}
      <Pagination page={p} count={count} />
    </div>
  );
};

export default FeeListPage;
