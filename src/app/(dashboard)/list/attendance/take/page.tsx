import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import BulkAttendanceClient from "@/components/BulkAttendanceClient";

const TakeAttendancePage = async () => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (role !== "admin" && role !== "teacher") {
    redirect("/list/attendance");
  }

  const lessons = await prisma.lesson.findMany({
    where: {
      ...(role === "teacher" ? { teacherId: userId! } : {}),
    },
    include: {
      subject: { select: { name: true } },
      class: {
        select: {
          id: true,
          name: true,
          students: {
            select: { id: true, name: true, surname: true },
            orderBy: { surname: "asc" },
          },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return <BulkAttendanceClient lessons={lessons} />;
};

export default TakeAttendancePage;
