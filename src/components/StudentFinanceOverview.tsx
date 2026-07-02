import { FeeStatus } from "@prisma/client";
import prisma from "@/lib/prisma";
import Link from "next/link";
import NewPaymentButton from "./NewPaymentButton";
import { Banknote, AlertTriangle } from "lucide-react";

const StudentFinanceOverview = async ({ studentId }: { studentId: string }) => {
  try {
    // Bundle all queries into a single transaction to avoid connection pool issues
    const [pendingFees, allPayments, recentTransactions] = await prisma.$transaction([
      prisma.studentFee.findMany({
        where: { studentId, status: { in: [FeeStatus.PENDING, FeeStatus.PARTIAL] } },
        include: { fee: true },
      }),
      prisma.payment.findMany({
        where: { studentFee: { studentId } },
        select: { amount: true },
      }),
      prisma.payment.findMany({
        where: { studentFee: { studentId } },
        take: 3,
        orderBy: { date: "desc" },
        include: { studentFee: { include: { fee: true } } },
      }),
    ]);

    const totalOutstanding = pendingFees.reduce(
      (acc, curr) => acc + curr.fee.amount,
      0,
    );
    const totalPaid = allPayments.reduce((acc, curr) => acc + curr.amount, 0);
    const totalBillable = totalPaid + totalOutstanding;
    const paidPercentage =
      totalBillable > 0 ? Math.round((totalPaid / totalBillable) * 100) : 0;

    return (
      <div className="bg-white rounded-xl p-5 flex flex-col gap-5 shadow-sm border border-gray-100">
        <div className="flex justify-between items-center">
          <h1 className="text-base font-bold text-gray-800">Finance</h1>
          <Link
            href="/list/finance"
            className="text-[10px] font-semibold text-blue-600 hover:underline"
          >
            View All
          </Link>
        </div>

        {/* Outstanding Card */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-gray-50 to-white border border-gray-200 shadow-sm">
          <div className="flex justify-between items-start mb-1.5">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Outstanding
            </p>
            <span
              className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${totalOutstanding > 0 ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"}`}
            >
              {totalOutstanding > 0 ? "Due" : "Clear"}
            </span>
          </div>
          <p className="text-2xl font-extrabold text-gray-900 tracking-tight">
            GH₵{totalOutstanding.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
          <div className="mt-3">
            <div className="flex justify-between text-[9px] uppercase font-bold text-gray-400 mb-1">
              <span>Progress</span>
              <span>{paidPercentage}%</span>
            </div>
            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-500"
                style={{ width: `${paidPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Paid / Billable */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg border border-gray-100">
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
              Billable
            </p>
            <p className="text-sm font-bold text-gray-800">
              GH₵{totalBillable.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="p-3 rounded-lg border border-gray-100">
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
              Paid
            </p>
            <p className="text-sm font-bold text-emerald-600">
              GH₵{totalPaid.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        {/* Recent Transactions */}
        <div>
          <h4 className="font-bold text-[10px] text-gray-400 uppercase tracking-wider mb-3">
            Recent
          </h4>
          <div className="space-y-3">
            {recentTransactions.map((tx) => (
              <div
                key={tx.id}
                className="flex justify-between items-center"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Banknote className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-700">
                      {tx.studentFee.fee.title}
                    </p>
                    <p className="text-[9px] text-gray-400">
                      {new Date(tx.date).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
                <p className="text-xs font-bold text-gray-900">
                  GH₵{tx.amount.toFixed(2)}
                </p>
              </div>
            ))}
            {recentTransactions.length === 0 && (
              <p className="text-[10px] text-gray-400 italic text-center py-3">
                No transactions yet
              </p>
            )}
          </div>
        </div>

        <div className="pt-2 border-t border-gray-100">
          <NewPaymentButton studentId={studentId} pendingFees={pendingFees} />
        </div>
      </div>
    );
  } catch (error) {
    console.error("StudentFinanceOverview error:", error);
    return (
      <div className="bg-white rounded-xl p-5 flex flex-col items-center justify-center gap-3 shadow-sm border border-gray-100 min-h-[200px]">
        <AlertTriangle className="w-8 h-8 text-orange-400" />
        <p className="text-sm font-semibold text-gray-600">
          Unable to load finance data
        </p>
        <p className="text-xs text-gray-400 text-center">
          Please refresh the page to try again.
        </p>
      </div>
    );
  }
};

export default StudentFinanceOverview;
