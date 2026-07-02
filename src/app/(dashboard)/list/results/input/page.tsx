import ResultInputForm from "@/components/forms/ResultInputForm";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";

const ResultInputPage = async () => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;
  const currentUserId = userId;

  if (role !== "admin" && role !== "teacher") {
    return redirect("/");
  }

  // Fetch classes based on role
  let classes = [];

  if (role === "admin") {
    // Admin sees all classes
    classes = await prisma.class.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
  } else {
    // Teacher sees their classes (classes associated with their lessons)
    // Find classes where there is at least one lesson taught by this teacher
    classes = await prisma.class.findMany({
      where: {
        lessons: {
          some: {
            teacherId: currentUserId!,
          },
        },
      },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
  }

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold">Input Results</h1>
      </div>

      <ResultInputForm
        classes={classes}
        currentUserId={currentUserId!}
        role={role!}
      />
    </div>
  );
};

export default ResultInputPage;
