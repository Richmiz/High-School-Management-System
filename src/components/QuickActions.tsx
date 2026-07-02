"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  GraduationCap,
  Receipt,
  ChevronRight,
} from "lucide-react";
import CollectPaymentModal from "./CollectPaymentModal";

const QuickActions = () => {
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const linkActions = [
    {
      href: "/list/finance/fees",
      icon: <GraduationCap className="w-5 h-5" />,
      label: "Manage Fees",
      description: "Create or edit fee types",
      iconBg: "bg-purple-600",
      hoverBorder: "hover:border-purple-500",
      hoverText: "group-hover:text-purple-600",
    },
    {
      href: "/list/finance/payments",
      icon: <Receipt className="w-5 h-5" />,
      label: "All Payments",
      description: "View payment history",
      iconBg: "bg-emerald-600",
      hoverBorder: "hover:border-emerald-500",
      hoverText: "group-hover:text-emerald-600",
    },
  ];

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm flex flex-col h-full">
        <h3 className="text-gray-900 text-base font-bold mb-5">Quick Actions</h3>
        <div className="flex flex-col gap-3 flex-1">
          {/* Collect Payment - opens modal */}
          <button
            onClick={() => setShowPaymentModal(true)}
            className="w-full bg-gray-50/50 hover:bg-white border border-gray-100 hover:border-blue-500 hover:shadow-md transition-all p-4 rounded-xl flex items-center gap-4 group text-left"
          >
            <div className="p-2.5 rounded-lg bg-blue-600 text-white shadow-sm">
              <CreditCard className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="block text-sm font-bold text-gray-800">
                Collect Payment
              </span>
              <span className="block text-xs text-gray-400 mt-0.5">
                Record a new fee payment
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>

          {/* Link-based actions */}
          {linkActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className={`w-full bg-gray-50/50 hover:bg-white border border-gray-100 ${action.hoverBorder} hover:shadow-md transition-all p-4 rounded-xl flex items-center gap-4 group`}
            >
              <div
                className={`p-2.5 rounded-lg ${action.iconBg} text-white shadow-sm`}
              >
                {action.icon}
              </div>
              <div className="flex-1 text-left min-w-0">
                <span className="block text-sm font-bold text-gray-800">
                  {action.label}
                </span>
                <span className="block text-xs text-gray-400 mt-0.5">
                  {action.description}
                </span>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-gray-300 ${action.hoverText} group-hover:translate-x-0.5 transition-all shrink-0`}
              />
            </Link>
          ))}
        </div>
      </div>

      {showPaymentModal && (
        <CollectPaymentModal onClose={() => setShowPaymentModal(false)} />
      )}
    </>
  );
};

export default QuickActions;
