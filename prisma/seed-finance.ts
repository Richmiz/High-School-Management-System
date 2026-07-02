import { PrismaClient, FeeCategory, PaymentMethod, FeeStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Finance Data...");

  // 1. Create Fees
  const term1Tuition = await prisma.fee.create({
    data: {
      title: "Term 1 Tuition",
      amount: 1500.0,
      dueDate: new Date(new Date().getFullYear(), 0, 31), // Jan 31
      category: FeeCategory.SCHOOL,
    },
  });

  const grade10Books = await prisma.fee.create({
    data: {
      title: "Grade 10 Books",
      amount: 500.0,
      dueDate: new Date(new Date().getFullYear(), 1, 15), // Feb 15
      category: FeeCategory.CLASS,
    },
  });

  const ptaDues = await prisma.fee.create({
    data: {
      title: "Annual PTA Dues",
      amount: 100.0,
      dueDate: new Date(new Date().getFullYear(), 2, 1),
      category: FeeCategory.PTA,
    },
  });

  // 2. Assign Fees (Create StudentFees)
  // Get all students
  const students = await prisma.student.findMany({ take: 5 });

  for (const student of students) {
    // Assign Tuition
    await prisma.studentFee.create({
      data: {
        studentId: student.id,
        feeId: term1Tuition.id,
        status: FeeStatus.PENDING,
      },
    });

    // Assign PTA
    await prisma.studentFee.create({
      data: {
        studentId: student.id,
        feeId: ptaDues.id,
        status: FeeStatus.PAID,
        payments: {
          create: {
            amount: 100.0,
            method: PaymentMethod.CASH,
            date: new Date(),
          },
        },
      },
    });
  }
  
  console.log("Finance Data Seeded!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
