import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Prisma } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import Pagination from "@/components/Pagination";
import TableSearch from "@/components/TableSearch";
import { ArrowLeft, ArrowDownLeft } from "lucide-react";

const methodLabels: Record<string, string> = {
  CASH: "Cash",
  BANK_TRANSFER: "Bank Transfer",
  MOBILE_MONEY: "Mobile Money",
};

const categoryColors: Record<string, string> = {
  SCHOOL: "bg-blue-50 text-blue-700",
  CLASS: "bg-purple-50 text-purple-700",
  PTA: "bg-amber-50 text-amber-700",
  CUSTOM: "bg-gray-100 text-gray-700",
};

const PaymentsPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { page, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;

  const query: Prisma.PaymentWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "search":
            query.studentFee = {
              student: {
                OR: [
                  { name: { contains: value, mode: "insensitive" } },
                  { surname: { contains: value, mode: "insensitive" } },
                ],
              },
            };
            break;
          case "method":
            query.method = value as any;
            break;
          default:
            break;
        }
      }
    }
  }

  const [data, count] = await prisma.$transaction([
    prisma.payment.findMany({
      where: query,
      include: {
        studentFee: {
          include: {
            fee: true,
            student: {
              select: {
                name: true,
                surname: true,
                img: true,
                class: { select: { name: true } },
              },
            },
          },
        },
      },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
      orderBy: { date: "desc" },
    }),
    prisma.payment.count({ where: query }),
  ]);

  // Summary stats
  const totalOnPage = data.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      {/* TOP */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/list/finance"
            className="flex items-center w-8 h-8 justify-center bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-lg font-semibold">All Payments</h1>
            <p className="text-xs text-gray-400">
              {count} total payments
            </p>
          </div>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <TableSearch />
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Date
              </th>
              <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Student
              </th>
              <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider hidden md:table-cell">
                Fee Type
              </th>
              <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider hidden md:table-cell">
                Method
              </th>
              <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right">
                Amount
              </th>
              <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {data.map((tx) => (
              <tr
                key={tx.id}
                className="hover:bg-blue-50/30 transition-colors"
              >
                <td className="px-4 py-3 text-xs font-medium text-gray-500">
                  {new Date(tx.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Image
                      src={tx.studentFee.student.img || "/noAvatar.png"}
                      alt=""
                      width={32}
                      height={32}
                      className="w-8 h-8 rounded-full object-cover border border-gray-100"
                    />
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {tx.studentFee.student.name}{" "}
                        {tx.studentFee.student.surname}
                      </p>
                      <p className="text-[10px] text-gray-400">
                        {tx.studentFee.student.class?.name || "N/A"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${categoryColors[tx.studentFee.fee.category] || "bg-gray-100 text-gray-600"}`}
                  >
                    {tx.studentFee.fee.title}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-gray-500 hidden md:table-cell">
                  {methodLabels[tx.method] || tx.method}
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="text-sm font-bold text-gray-900">
                    GH₵{tx.amount.toFixed(2)}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600">
                    <ArrowDownLeft className="w-3 h-3" />
                    Paid
                  </span>
                </td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-gray-400 text-sm"
                >
                  No payments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {/* PAGINATION */}
      <Pagination page={p} count={count} />
    </div>
  );
};

export default PaymentsPage;
