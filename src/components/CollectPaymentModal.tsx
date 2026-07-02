"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { recordPayment } from "@/lib/actions/finance";
import { toast } from "react-toastify";
import {
  X,
  Search,
  Banknote,
  Building2,
  Smartphone,
  CheckCircle2,
  User,
  ChevronDown,
} from "lucide-react";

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

type Grade = {
  id: number;
  level: number;
  _count: { students: number };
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
    label: "Bank",
    icon: <Building2 className="w-4 h-4" />,
  },
  {
    value: "MOBILE_MONEY",
    label: "MoMo",
    icon: <Smartphone className="w-4 h-4" />,
  },
];

const CollectPaymentModal = ({ onClose }: { onClose: () => void }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("");
  const [grades, setGrades] = useState<Grade[]>([]);
  const [gradesLoaded, setGradesLoaded] = useState(false);
  const [students, setStudents] = useState<StudentResult[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<StudentResult | null>(
    null,
  );
  const [selectedCategory, setSelectedCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("CASH");
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [success, setSuccess] = useState(false);
  const amountRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Load grades on first open
  const loadGrades = async () => {
    if (gradesLoaded) return;
    try {
      const res = await fetch("/api/finance/grades");
      const data = await res.json();
      setGrades(data);
      setGradesLoaded(true);
    } catch {
      // silently fail
    }
  };

  // Load grades when modal opens
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    loadGrades();
  }, []);

  const searchStudents = async (gradeId?: string) => {
    setSearching(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set("q", searchQuery);
      if (gradeId || selectedGrade)
        params.set("gradeId", gradeId || selectedGrade);
      const res = await fetch(
        `/api/finance/search-students?${params.toString()}`,
      );
      const data = await res.json();
      setStudents(data);
    } catch {
      toast.error("Failed to search students");
    } finally {
      setSearching(false);
    }
  };

  const handleGradeChange = (gradeId: string) => {
    setSelectedGrade(gradeId);
    setSelectedStudent(null);
    if (gradeId) {
      searchStudents(gradeId);
    } else {
      setStudents([]);
    }
  };

  const formatAmount = () => {
    if (amount) {
      const num = parseFloat(amount);
      if (!isNaN(num)) {
        setAmount(num.toFixed(2));
      }
    }
  };

  const handleSubmit = async () => {
    if (
      !selectedStudent ||
      !selectedCategory ||
      !amount ||
      parseFloat(amount) <= 0
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      const response = await recordPayment(
        { feeCategory: selectedCategory, amount: parseFloat(amount), method },
        selectedStudent.id,
      );

      if (response.success) {
        toast.success(response.message);
        setSuccess(true);
        router.refresh();
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        toast.error(response.message);
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl w-full max-w-md p-10 text-center shadow-2xl">
          <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-gray-800 mb-1">
            Payment Recorded!
          </h2>
          <p className="text-sm text-gray-400">Closing...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-gray-800">Collect Payment</h2>
            <p className="text-xs text-gray-400">
              Search student and record payment
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 hover:bg-gray-200 transition-colors text-gray-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Step 1: Find Student */}
          {!selectedStudent ? (
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                1. Find Student
              </label>

              {/* Grade filter */}
              <div className="mb-3">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => handleGradeChange("")}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      !selectedGrade
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    All
                  </button>
                  {grades.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => handleGradeChange(String(g.id))}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        selectedGrade === String(g.id)
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                      }`}
                    >
                      Grade {g.level}
                      <span className="ml-1 opacity-60">
                        ({g._count.students})
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Search bar */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && searchStudents()}
                    placeholder="Type name and press Enter..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={() => searchStudents()}
                  disabled={searching}
                  className="px-4 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {searching ? "..." : "Search"}
                </button>
              </div>

              {/* Student results */}
              {students.length > 0 && (
                <div className="mt-3 space-y-1.5 max-h-48 overflow-y-auto">
                  {students.map((student) => (
                    <button
                      key={student.id}
                      onClick={() => setSelectedStudent(student)}
                      className="w-full flex items-center gap-3 p-2.5 rounded-lg border border-gray-100 hover:border-blue-400 hover:bg-blue-50/50 transition-all text-left"
                    >
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                        <User className="w-4 h-4 text-gray-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">
                          {student.name} {student.surname}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          {student.class?.name || "No class"}
                        </p>
                      </div>
                      {student.studentFees.some(
                        (sf) => sf.status !== "PAID",
                      ) && (
                        <span className="text-[9px] font-bold bg-orange-50 text-orange-600 px-1.5 py-0.5 rounded shrink-0">
                          Pending
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {students.length === 0 &&
                searching === false &&
                (searchQuery || selectedGrade) && (
                  <p className="text-xs text-gray-400 text-center mt-4">
                    {searchQuery || selectedGrade
                      ? "No students found. Try a different search."
                      : "Select a grade or search by name."}
                  </p>
                )}
            </div>
          ) : (
            <>
              {/* Selected student badge */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Student
                </label>
                <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 border border-blue-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <User className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-800">
                        {selectedStudent.name} {selectedStudent.surname}
                      </p>
                      <p className="text-[10px] text-gray-500">
                        {selectedStudent.class?.name || "No class"}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedStudent(null);
                      setSelectedCategory("");
                      setAmount("");
                    }}
                    className="text-xs text-blue-600 font-semibold hover:underline"
                  >
                    Change
                  </button>
                </div>
              </div>

              {/* Fee Category */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Fee Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {feeCategories.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => setSelectedCategory(cat.value)}
                      className={`py-2.5 px-3 rounded-lg border text-sm font-medium text-center transition-all ${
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
                  <div className="mt-3 space-y-1.5">
                    {selectedStudent.studentFees
                      .filter(
                        (sf) =>
                          sf.fee.category === selectedCategory &&
                          sf.status !== "PAID",
                      )
                      .map((sf) => {
                        const paid = sf.payments.reduce(
                          (s, p) => s + p.amount,
                          0,
                        );
                        const remaining = sf.fee.amount - paid;
                        return (
                          <div
                            key={sf.id}
                            className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 border border-gray-100 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-gray-700">
                                {sf.fee.title}
                              </p>
                              <p className="text-gray-400 text-[10px]">
                                Paid GH₵{paid.toFixed(2)} of GH₵
                                {sf.fee.amount.toFixed(2)}
                              </p>
                            </div>
                            <p className="font-bold text-orange-600">
                              GH₵{remaining.toFixed(2)}
                            </p>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* Amount */}
              {selectedCategory &&
                (() => {
                  // Calculate max amount = total remaining for this fee category
                  const maxAmount =
                    selectedStudent?.studentFees
                      .filter(
                        (sf) =>
                          sf.fee.category === selectedCategory &&
                          sf.status !== "PAID",
                      )
                      .reduce((total, sf) => {
                        const paid = sf.payments.reduce(
                          (s, p) => s + p.amount,
                          0,
                        );
                        return total + (sf.fee.amount - paid);
                      }, 0) || 0;

                  return (
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                        Amount
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">
                          GH₵
                        </span>
                        <input
                          ref={amountRef}
                          type="number"
                          step="0.01"
                          min="0"
                          max={maxAmount > 0 ? maxAmount : undefined}
                          value={amount}
                          onChange={(e) => {
                            const val = e.target.value;
                            // Prevent typing more than max
                            if (maxAmount > 0 && parseFloat(val) > maxAmount) {
                              setAmount(maxAmount.toFixed(2));
                            } else {
                              setAmount(val);
                            }
                          }}
                          onBlur={formatAmount}
                          placeholder="0.00"
                          className="w-full pl-11 pr-4 py-3 rounded-lg border border-gray-200 font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      {maxAmount > 0 && (
                        <p className="text-xs text-gray-400 mt-1.5">
                          Maximum:{" "}
                          <span className="font-semibold text-gray-600">
                            GH₵{maxAmount.toFixed(2)}
                          </span>
                        </p>
                      )}
                      {amount &&
                        parseFloat(amount) > maxAmount &&
                        maxAmount > 0 && (
                          <p className="text-xs text-red-500 mt-1">
                            Amount cannot exceed the remaining balance
                          </p>
                        )}
                    </div>
                  );
                })()}

              {/* Payment Method */}
              {selectedCategory && amount && (
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    Payment Method
                  </label>
                  <div className="flex gap-2">
                    {paymentMethods.map((m) => (
                      <button
                        key={m.value}
                        onClick={() => setMethod(m.value)}
                        className={`flex-1 py-2.5 px-2 rounded-lg border text-xs font-bold text-center transition-all flex flex-col items-center gap-1.5 ${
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
              )}
            </>
          )}
        </div>

        {/* Footer Actions */}
        {selectedStudent &&
          selectedCategory &&
          amount &&
          parseFloat(amount) > 0 && (
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 shrink-0">
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-lg bg-blue-600 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition-colors disabled:opacity-70"
                >
                  {loading
                    ? "Processing..."
                    : `Pay GH₵${parseFloat(amount).toFixed(2)}`}
                </button>
              </div>
            </div>
          )}
      </div>
    </div>
  );
};

export default CollectPaymentModal;
