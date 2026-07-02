"use server";

import prisma from "@/lib/prisma";
import { FeeCategory, FeeStatus, PaymentMethod } from "@prisma/client";
import { revalidatePath } from "next/cache";

// Record a payment against a student's fee
export const recordPayment = async (data: any, studentId: string) => {
  const { amount, feeCategory, method } = data;

  try {
    // Find a PENDING studentFee for this category
    let studentFee = await prisma.studentFee.findFirst({
      where: {
        studentId,
        fee: { category: feeCategory as FeeCategory },
        status: FeeStatus.PENDING,
      },
      orderBy: { fee: { dueDate: "asc" } },
    });

    // Fallback: find PARTIAL
    if (!studentFee) {
      studentFee = await prisma.studentFee.findFirst({
        where: {
          studentId,
          fee: { category: feeCategory as FeeCategory },
          status: FeeStatus.PARTIAL,
        },
      });
    }

    // Fallback: find any non-PAID studentFee of this category
    if (!studentFee) {
      studentFee = await prisma.studentFee.findFirst({
        where: {
          studentId,
          fee: { category: feeCategory as FeeCategory },
          status: { not: FeeStatus.PAID },
        },
      });
    }

    // If still no studentFee exists, auto-create a fee and assign it
    if (!studentFee) {
      // Look for an existing fee of this category to assign
      let fee = await prisma.fee.findFirst({
        where: { category: feeCategory as FeeCategory },
        orderBy: { createdAt: "desc" },
      });

      // If no fee exists at all, create one
      if (!fee) {
        const categoryLabels: Record<string, string> = {
          SCHOOL: "School Fee",
          CLASS: "Class Fee",
          PTA: "PTA Dues",
          CUSTOM: "Miscellaneous Fee",
        };
        fee = await prisma.fee.create({
          data: {
            title: categoryLabels[feeCategory] || "Fee",
            amount: parseFloat(amount),
            dueDate: new Date(),
            category: feeCategory as FeeCategory,
          },
        });
      }

      // Create the StudentFee assignment
      studentFee = await prisma.studentFee.create({
        data: {
          studentId,
          feeId: fee.id,
          status: FeeStatus.PENDING,
        },
      });
    }

    await prisma.payment.create({
      data: {
        amount: parseFloat(amount),
        method: method as PaymentMethod,
        studentFeeId: studentFee.id,
        date: new Date(),
      },
    });

    // Check if fee is fully paid and update status
    const allPayments = await prisma.payment.findMany({
      where: { studentFeeId: studentFee.id },
    });
    const totalPaid = allPayments.reduce((sum, p) => sum + p.amount, 0);
    const fee = await prisma.fee.findUnique({ where: { id: studentFee.feeId } });

    if (fee) {
      let newStatus: FeeStatus = FeeStatus.PENDING;
      if (totalPaid >= fee.amount) {
        newStatus = FeeStatus.PAID;
      } else if (totalPaid > 0) {
        newStatus = FeeStatus.PARTIAL;
      }
      await prisma.studentFee.update({
        where: { id: studentFee.id },
        data: { status: newStatus },
      });
    }

    revalidatePath("/list/students/[id]");
    revalidatePath("/list/finance");
    revalidatePath("/list/finance/payments");
    revalidatePath("/list/finance/collect");
    return { success: true, message: "Payment recorded successfully!" };
  } catch (err) {
    console.error("recordPayment error:", err);
    return { success: false, message: "Failed to record payment." };
  }
};

// Create a new fee type
type currentState = {
  success: boolean;
  error: boolean;
  message?: string;
};

export const createFee = async (currentState: currentState, data: any) => {
  try {
    const fee = await prisma.fee.create({
      data: {
        title: data.title,
        amount: parseFloat(data.amount),
        dueDate: new Date(data.dueDate),
        category: data.category as FeeCategory,
        classId: data.classId ? parseInt(data.classId) : null,
        gradeId: data.gradeId ? parseInt(data.gradeId) : null,
      },
    });

    // If gradeId is set, assign to all students in that grade
    if (data.gradeId) {
      const students = await prisma.student.findMany({
        where: { gradeId: parseInt(data.gradeId) },
        select: { id: true },
      });
      if (students.length > 0) {
        await prisma.studentFee.createMany({
          data: students.map((s) => ({
            studentId: s.id,
            feeId: fee.id,
            status: FeeStatus.PENDING as FeeStatus,
          })),
        });
      }
    }
    // If classId is set (and no gradeId), assign to all students in that class
    else if (data.classId) {
      const students = await prisma.student.findMany({
        where: { classId: parseInt(data.classId) },
        select: { id: true },
      });
      if (students.length > 0) {
        await prisma.studentFee.createMany({
          data: students.map((s) => ({
            studentId: s.id,
            feeId: fee.id,
            status: FeeStatus.PENDING as FeeStatus,
          })),
        });
      }
    }

    revalidatePath("/list/finance");
    revalidatePath("/list/finance/fees");
    return { success: true, error: false };
  } catch (err) {
    console.error("createFee error:", err);
    return {
      success: false,
      error: true,
      message: "Failed to create fee.",
    };
  }
};

export const updateFee = async (currentState: currentState, data: any) => {
  try {
    await prisma.fee.update({
      where: { id: parseInt(data.id) },
      data: {
        title: data.title,
        amount: parseFloat(data.amount),
        dueDate: new Date(data.dueDate),
        category: data.category as FeeCategory,
        classId: data.classId ? parseInt(data.classId) : null,
        gradeId: data.gradeId ? parseInt(data.gradeId) : null,
      },
    });

    revalidatePath("/list/finance");
    revalidatePath("/list/finance/fees");
    return { success: true, error: false };
  } catch (err) {
    console.error("updateFee error:", err);
    return {
      success: false,
      error: true,
      message: "Failed to update fee.",
    };
  }
};

export const deleteFee = async (currentState: currentState, data: FormData) => {
  const id = data.get("id") as string;

  try {
    // Check if there are payments against this fee
    const paymentsCount = await prisma.payment.count({
      where: { studentFee: { feeId: parseInt(id) } },
    });

    if (paymentsCount > 0) {
      return {
        success: false,
        error: true,
        message: `Cannot delete: ${paymentsCount} payments recorded against this fee.`,
      };
    }

    // Delete associated studentFees first, then the fee
    await prisma.$transaction([
      prisma.studentFee.deleteMany({ where: { feeId: parseInt(id) } }),
      prisma.fee.delete({ where: { id: parseInt(id) } }),
    ]);

    revalidatePath("/list/finance");
    revalidatePath("/list/finance/fees");
    return { success: true, error: false };
  } catch (err) {
    console.error("deleteFee error:", err);
    return {
      success: false,
      error: true,
      message: "Failed to delete fee.",
    };
  }
};
