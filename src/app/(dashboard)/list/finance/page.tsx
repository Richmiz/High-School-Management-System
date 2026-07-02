import prisma from "@/lib/prisma";
import FinanceBarChart from "@/components/FinanceBarChart";
import KPICard from "@/components/KPICard";
import QuickActions from "@/components/QuickActions";
import TransactionList from "@/components/TransactionList";
import { FeeCategory, FeeStatus } from "@prisma/client";
import {
  Banknote,
  Clock,
  Users,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";

const FinancePage = async () => {
  // 1. Total Collection (sum of all payments)
  const totalCollection = await prisma.payment.aggregate({
    _sum: { amount: true },
  });

  // 2. Pending Fees
  const pendingFees = await prisma.studentFee.findMany({
    where: { status: FeeStatus.PENDING },
    include: { fee: true },
  });
  const pendingAmount = pendingFees.reduce(
    (acc, curr) => acc + curr.fee.amount,
    0,
  );

  // 3. PTA Dues Collected
  const ptaDuesCollected = await prisma.payment.aggregate({
    where: {
      studentFee: {
        fee: { category: FeeCategory.PTA },
      },
    },
    _sum: { amount: true },
  });

  // 4. Class Fees Collected
  const classFeesCollected = await prisma.payment.aggregate({
    where: {
      studentFee: {
        fee: { category: FeeCategory.CLASS },
      },
    },
    _sum: { amount: true },
  });

  // 5. Recent Transactions
  const recentTransactions = await prisma.payment.findMany({
    take: 8,
    orderBy: { date: "desc" },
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
  });

  // 6. Weekly data for chart
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const weeklyPayments = await prisma.payment.findMany({
    where: {
      date: { gte: sevenDaysAgo },
    },
    select: { date: true, amount: true },
  });

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const weeklyData = dayNames.map((name, idx) => {
    const dayPayments = weeklyPayments.filter(
      (p) => new Date(p.date).getDay() === idx,
    );
    return {
      name,
      amount: dayPayments.reduce((sum, p) => sum + p.amount, 0),
    };
  });

  // 7. Counts
  const totalStudents = await prisma.student.count();
  const studentsWithPending = await prisma.studentFee.groupBy({
    by: ["studentId"],
    where: { status: FeeStatus.PENDING },
  });

  const formatAmount = (amount: number) =>
    `GH₵${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="p-4 flex flex-col gap-5 flex-1">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Financial Overview</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {studentsWithPending.length} of {totalStudents} students have pending fees
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/list/finance/payments"
            className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors shadow-sm"
          >
            <TrendingUp className="w-4 h-4" />
            <span>All Transactions</span>
          </Link>
        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KPICard
          title="Total Collection"
          amount={formatAmount(totalCollection._sum.amount || 0)}
          icon={<Banknote className="w-6 h-6" />}
          color="primary"
        />
        <KPICard
          title="Pending Fees"
          amount={formatAmount(pendingAmount)}
          icon={<Clock className="w-6 h-6" />}
          color="orange"
          subtitle={`${studentsWithPending.length} students`}
        />
        <KPICard
          title="PTA Dues"
          amount={formatAmount(ptaDuesCollected._sum.amount || 0)}
          icon={<Users className="w-6 h-6" />}
          color="purple"
        />
        <KPICard
          title="Class Fees"
          amount={formatAmount(classFeesCollected._sum.amount || 0)}
          icon={<TrendingUp className="w-6 h-6" />}
          color="green"
        />
      </div>

      {/* MIDDLE SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 h-[380px]">
          <FinanceBarChart data={weeklyData} />
        </div>
        <div className="h-[380px]">
          <QuickActions />
        </div>
      </div>

      {/* BOTTOM SECTION */}
      <TransactionList transactions={recentTransactions} />
    </div>
  );
};

export default FinancePage;
