import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";

  if (!q || q.length < 2) {
    return NextResponse.json([]);
  }

  try {
    const parents = await prisma.parent.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { surname: { contains: q, mode: "insensitive" } },
          { phone: { contains: q, mode: "insensitive" } },
          { username: { contains: q, mode: "insensitive" } },
        ],
      },
      select: {
        id: true,
        name: true,
        surname: true,
        phone: true,
      },
      take: 10,
    });

    return NextResponse.json(parents);
  } catch (error) {
    console.error("Error searching parents:", error);
    return NextResponse.json([], { status: 500 });
  }
}
