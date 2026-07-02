import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const grades = await prisma.grade.findMany({
    orderBy: { level: "asc" },
    select: {
      id: true,
      level: true,
      _count: { select: { students: true } },
    },
  });

  return NextResponse.json(grades);
}
