import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { Users, BookOpen, Plus, Pencil, Trash2 } from "lucide-react";
import FormContainer from "@/components/FormContainer";

const GradesListPage = async () => {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const grades = await prisma.grade.findMany({
    orderBy: { level: "asc" },
    include: {
      _count: {
        select: {
          classess: true,
          students: true,
        },
      },
      classess: {
        select: {
          id: true,
          name: true,
          capacity: true,
          supervisor: {
            select: { name: true, surname: true },
          },
          _count: {
            select: { students: true },
          },
        },
        orderBy: { name: "asc" },
      },
    },
  });

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-lg font-semibold">All Grades</h1>
        {role === "admin" && <FormContainer table="grade" type="create" />}
      </div>

      {/* Grades Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {grades.map((grade) => (
          <div
            key={grade.id}
            className="rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow"
          >
            {/* Grade Header */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                Grade {grade.level}
              </h2>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Users className="w-3.5 h-3.5" />
                  {grade._count.students}
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <BookOpen className="w-3.5 h-3.5" />
                  {grade._count.classess}{" "}
                  {grade._count.classess === 1 ? "class" : "classes"}
                </div>
                {role === "admin" && (
                  <div className="flex items-center gap-1 ml-2">
                    <FormContainer table="grade" type="update" data={grade} />
                    <FormContainer table="grade" type="delete" id={grade.id} />
                  </div>
                )}
              </div>
            </div>

            {/* Classes in this Grade */}
            {grade.classess.length > 0 ? (
              <div className="space-y-2">
                {grade.classess.map((cls) => (
                  <Link
                    key={cls.id}
                    href={`/list/classes/${cls.id}`}
                    className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-blue-50 border border-gray-100 hover:border-blue-200 transition-all group"
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-800 group-hover:text-blue-700">
                        {cls.name}
                      </p>
                      <p className="text-[10px] text-gray-400">
                        {cls.supervisor
                          ? `${cls.supervisor.name} ${cls.supervisor.surname}`
                          : "No supervisor"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-700">
                        {cls._count.students}
                        <span className="text-gray-400 font-normal">
                          /{cls.capacity}
                        </span>
                      </p>
                      <p className="text-[10px] text-gray-400">students</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-4">
                No classes in this grade
              </p>
            )}
          </div>
        ))}
      </div>

      {grades.length === 0 && (
        <p className="text-center text-gray-400 py-12">No grades found.</p>
      )}
    </div>
  );
};

export default GradesListPage;
