"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { recordPayment } from "@/lib/actions/finance";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  Search,
  Banknote,
  Building2,
  Smartphone,
  CheckCircle2,
  User,
} from "lucide-react";
import Link from "next/link";

type StudentResult = {
  id: string;
  name: string;
  surname: string;
  class: { name: string } | null;
  img: string | null;
  studentFees: {
    id: number;
    status: string;
    fee: {
      id: number;
      title: string;
      amount: number;
      category: string;
    };
    payments: {
      amount: number;
    }[];
  }[];
};

const feeCategories = [
  { value: "SCHOOL", label: "School Fee", color: "bg-blue-100 text-blue-700 border-blue-200" },
  { value: "CLASS", label: "Class Fee", color: "bg-purple-100 text-purple-700 border-purple-200" },
  { value: "PTA", label: "PTA Dues", color: "bg-amber-100 text-amber-700 border-amber-200" },
  { value: "CUSTOM", label: "Other", color: "bg-gray-100 text-gray-700 border-gray-200" },
];

const paymentMethods = [
  { value: "CASH", label: "Cash", icon: <Banknote className="w-5 h-5" /> },
  { value: "BANK_TRANSFER", label: "Bank Transfer", icon: <Building2 className="w-5 h-5" /> },
  { value: "MOBILE_MONEY", label: "Mobile Money", icon: <Smartphone className="w-5 h-5" /> },
];

const CollectPaymentPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [students, setStudents] = useState<StudentResult[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<StudentResult | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("CASH");
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const searchStudents = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(`/api/finance/search-students?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      setStudents(data);
    } catch {
      toast.error("Failed to search students");
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedStudent || !selectedCategory || !amount || parseFloat(amount) <= 0) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      const response = await recordPayment(
        {
          feeCategory: selectedCategory,
          amount: parseFloat(amount),
          method,
        },
        selectedStudent.id,
      );

      if (response.success) {
        toast.success(response.message);
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          setSelectedStudent(null);
          setSelectedCategory("");
          setAmount("");
          setMethod("CASH");
          setStudents([]);
          setSearchQuery("");
        }, 2000);
      } else {
        toast.error(response.message);
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 flex-1">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/list/finance"
            className="flex items-center w-8 h-8 justify-center bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Collect Payment</h1>
            <p className="text-xs text-gray-400">Search for a student and record their payment</p>
          </div>
        </div>

        {success ? (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800 mb-1">Payment Recorded!</h2>
            <p className="text-sm text-gray-400">The payment has been saved successfully.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Step 1: Search Student */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">
                1. Find Student
              </h2>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && searchStudents()}
                    placeholder="Type student name and press Enter..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={searchStudents}
                  disabled={searching}
                  className="px-4 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {searching ? "..." : "Search"}
                </button>
              </div>

              {students.length > 0 && !selectedStudent && (
                <div className="mt-4 space-y-2 max-h-60 overflow-y-auto">
                  {students.map((student) => (
                    <button
                      key={student.id}
                      onClick={() => setSelectedStudent(student)}
                      className="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-blue-500 hover:bg-blue-50/50 transition-all text-left"
                    >
                      <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                        <User className="w-4 h-4 text-gray-500" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {student.name} {student.surname}
                        </p>
                        <p className="text-xs text-gray-400">
                          {student.class?.name || "No class"}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {selectedStudent && (
                <div className="mt-4 flex items-center justify-between p-3 rounded-lg bg-blue-50 border border-blue-100">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center">
                      <User className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-800">
                        {selectedStudent.name} {selectedStudent.surname}
                      </p>
                      <p className="text-xs text-gray-500">
                        {selectedStudent.class?.name || "No class"}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedStudent(null)}
                    className="text-xs text-blue-600 font-semibold hover:underline"
                  >
                    Change
                  </button>
                </div>
              )}
            </div>

            {/* Step 2: Fee Category */}
            {selectedStudent && (
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">
                  2. Select Fee Category
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  {feeCategories.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => setSelectedCategory(cat.value)}
                      className={`py-3 px-4 rounded-lg border text-sm font-semibold text-center transition-all ${
                        selectedCategory === cat.value
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Show pending fees for selected category */}
                {selectedCategory && selectedStudent.studentFees && (
                  <div className="mt-4 space-y-2">
                    {selectedStudent.studentFees
                      .filter(
                        (sf) =>
                          sf.fee.category === selectedCategory &&
                          sf.status !== "PAID",
                      )
                      .map((sf) => {
                        const paid = sf.payments.reduce((s, p) => s + p.amount, 0);
                        const remaining = sf.fee.amount - paid;
                        return (
                          <div
                            key={sf.id}
                            className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100"
                          >
                            <div>
                              <p className="text-sm font-semibold text-gray-700">
                                {sf.fee.title}
                              </p>
                              <p className="text-xs text-gray-400">
                                Paid: GH₵{paid.toFixed(2)} / GH₵{sf.fee.amount.toFixed(2)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold text-orange-600">
                                GH₵{remaining.toFixed(2)}
                              </p>
                              <p className="text-[10px] text-gray-400">remaining</p>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Amount & Method */}
            {selectedStudent && selectedCategory && (
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">
                  3. Payment Details
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">
                      Amount
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">
                        GH₵
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full pl-11 pr-4 py-3 rounded-lg border border-gray-200 font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">
                      Payment Method
                    </label>
                    <div className="flex gap-2">
                      {paymentMethods.map((m) => (
                        <button
                          key={m.value}
                          onClick={() => setMethod(m.value)}
                          className={`flex-1 py-3 px-2 rounded-lg border text-xs font-bold text-center transition-all flex flex-col items-center gap-1.5 ${
                            method === m.value
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          {m.icon}
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Submit */}
            {selectedStudent && selectedCategory && amount && (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full py-3 bg-blue-600 text-white font-bold text-sm rounded-xl shadow-md hover:bg-blue-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? "Processing..." : `Record GH₵${parseFloat(amount || "0").toFixed(2)} Payment`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CollectPaymentPage;
