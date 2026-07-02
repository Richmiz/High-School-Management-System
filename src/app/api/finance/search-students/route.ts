import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "";
  const gradeId = req.nextUrl.searchParams.get("gradeId") || "";

  if (!q.trim() && !gradeId) {
    return NextResponse.json([]);
  }

  const where: Prisma.StudentWhereInput = {};

  if (q.trim()) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { surname: { contains: q, mode: "insensitive" } },
    ];
  }

  if (gradeId) {
    where.gradeId = parseInt(gradeId);
  }

  const students = await prisma.student.findMany({
    where,
    take: 20,
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      surname: true,
      img: true,
      class: { select: { name: true } },
      studentFees: {
        include: {
          fee: {
            select: {
              id: true,
              title: true,
              amount: true,
              category: true,
            },
          },
          payments: {
            select: { amount: true },
          },
        },
      },
    },
  });

  return NextResponse.json(students);
}
