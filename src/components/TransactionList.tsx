import Image from "next/image";
import { Printer, ArrowUpRight, ArrowDownLeft } from "lucide-react";

type Transaction = {
  id: number;
  amount: number;
  date: Date;
  method: string;
  studentFee: {
    fee: {
      title: string;
      category: string;
    };
    student: {
      name: string;
      surname: string;
      img: string | null;
      class: {
        name: string;
      } | null;
    };
  };
};

const methodLabels: Record<string, string> = {
  CASH: "Cash",
  BANK_TRANSFER: "Bank Transfer",
  MOBILE_MONEY: "Mobile Money",
};

const categoryColors: Record<string, string> = {
  SCHOOL: "bg-blue-50 text-blue-600",
  CLASS: "bg-purple-50 text-purple-600",
  PTA: "bg-amber-50 text-amber-600",
  CUSTOM: "bg-gray-100 text-gray-600",
};

const TransactionList = ({ transactions }: { transactions: any[] }) => {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
        <h3 className="text-gray-800 text-base font-bold">
          Recent Transactions
        </h3>
        <span className="text-xs text-gray-400 font-medium">
          {transactions.length} records
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-50 bg-gray-50/50">
              <th className="px-6 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Student
              </th>
              <th className="px-6 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Fee Type
              </th>
              <th className="px-6 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Method
              </th>
              <th className="px-6 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right">
                Amount
              </th>
              <th className="px-6 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {transactions.map((tx) => (
              <tr
                key={tx.id}
                className="group hover:bg-blue-50/30 transition-colors"
              >
                <td className="px-6 py-3.5 text-xs font-medium text-gray-500">
                  {new Date(tx.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </td>
                <td className="px-6 py-3.5">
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
                <td className="px-6 py-3.5">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${categoryColors[tx.studentFee.fee.category] || "bg-gray-100 text-gray-600"}`}
                  >
                    {tx.studentFee.fee.title}
                  </span>
                </td>
                <td className="px-6 py-3.5 text-xs text-gray-500">
                  {methodLabels[tx.method] || tx.method}
                </td>
                <td className="px-6 py-3.5 text-right">
                  <span className="text-sm font-bold text-gray-900">
                    GH₵{tx.amount.toFixed(2)}
                  </span>
                </td>
                <td className="px-6 py-3.5 text-center">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600">
                    <ArrowDownLeft className="w-3 h-3" />
                    Paid
                  </span>
                </td>
              </tr>
            ))}
            {transactions.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-12 text-center text-gray-400 text-sm"
                >
                  No transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionList;
