"use client";

import { useForm } from "react-hook-form";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { recordPayment } from "@/lib/actions/finance";
import { toast } from "react-toastify";
import { X, Banknote, Building2, Smartphone } from "lucide-react";

type PaymentFormData = {
  feeCategory: string;
  amount: number;
  method: string;
};

const feeCategories = [
  { value: "SCHOOL", label: "School Fee" },
  { value: "CLASS", label: "Class Fee" },
  { value: "PTA", label: "PTA Dues" },
  { value: "CUSTOM", label: "Other" },
];

const paymentMethods = [
  { value: "CASH", label: "Cash", icon: <Banknote className="w-4 h-4" /> },
  {
    value: "BANK_TRANSFER",
    label: "Bank Transfer",
    icon: <Building2 className="w-4 h-4" />,
  },
  {
    value: "MOBILE_MONEY",
    label: "Mobile Money",
    icon: <Smartphone className="w-4 h-4" />,
  },
];

const PaymentModal = ({
  studentId,
  onClose,
  pendingFees,
}: {
  studentId: string;
  onClose: () => void;
  pendingFees: any[];
}) => {
  const { register, handleSubmit, watch, setValue } = useForm<PaymentFormData>({
    defaultValues: {
      amount: 0,
      method: "CASH",
    },
  });

  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const onSubmit = async (data: PaymentFormData) => {
    setLoading(true);
    try {
      const response = await recordPayment(data, studentId);
      if (response.success) {
        toast.success(response.message);
        router.refresh();
        onClose();
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-lg overflow-hidden flex flex-col shadow-2xl">
        {/* HEADER */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-lg font-bold text-gray-800">Record Payment</h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 hover:bg-gray-200 transition-colors text-gray-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* 1. FEE CATEGORY */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Fee Category
            </label>
            <div className="grid grid-cols-2 gap-2">
              {feeCategories.map((cat) => (
                <label key={cat.value} className="cursor-pointer relative">
                  <input
                    type="radio"
                    value={cat.value}
                    {...register("feeCategory")}
                    className="peer sr-only"
                  />
                  <div className="py-2.5 px-3 rounded-lg border border-gray-200 text-sm font-medium text-center text-gray-600 transition-all peer-checked:bg-blue-600 peer-checked:text-white peer-checked:border-blue-600 hover:bg-gray-50">
                    {cat.label}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* 2. AMOUNT */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Amount
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">
                GH₵
              </span>
              <input
                type="number"
                step="0.01"
                {...register("amount", { valueAsNumber: true })}
                onBlur={(e) => {
                  const num = parseFloat(e.target.value);
                  if (!isNaN(num)) {
                    e.target.value = num.toFixed(2);
                    setValue("amount", num);
                  }
                }}
                className="w-full pl-11 pr-4 py-3 rounded-lg border border-gray-200 font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="0.00"
              />
            </div>
          </div>

          {/* 3. METHOD */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Payment Method
            </label>
            <div className="flex gap-2">
              {paymentMethods.map((m) => (
                <label key={m.value} className="flex-1 cursor-pointer">
                  <input
                    type="radio"
                    value={m.value}
                    {...register("method")}
                    className="peer sr-only"
                  />
                  <div className="py-2.5 px-2 rounded-lg border border-gray-200 text-xs font-bold text-center text-gray-500 transition-all peer-checked:bg-emerald-50 peer-checked:text-emerald-700 peer-checked:border-emerald-200 hover:bg-gray-50 flex flex-col items-center gap-1.5">
                    {m.icon}
                    {m.label}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-lg bg-blue-600 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Processing..." : "Confirm Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentModal;
