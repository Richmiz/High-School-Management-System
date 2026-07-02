"use client";
import { useState } from "react";
import PaymentModal from "./PaymentModal";
import { PlusCircle } from "lucide-react";

const NewPaymentButton = ({
  studentId,
  pendingFees,
}: {
  studentId: string;
  pendingFees: any[];
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="w-full py-3 rounded-lg bg-blue-600 text-white font-bold text-sm shadow hover:bg-blue-700 transition-all flex items-center justify-center gap-2 group"
      >
        <PlusCircle className="w-4 h-4 group-hover:scale-110 transition-transform" />
        Record New Payment
      </button>
      {isOpen && (
        <PaymentModal
          studentId={studentId}
          onClose={() => setIsOpen(false)}
          pendingFees={pendingFees}
        />
      )}
    </>
  );
};

export default NewPaymentButton;
