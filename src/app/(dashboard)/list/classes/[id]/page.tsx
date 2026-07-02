import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import FormContainer from "@/components/FormContainer";
import { ArrowLeft, Users, BookOpen, GraduationCap, User } from "lucide-react";

const ClassDetailPage = async ({ params }: { params: { id: string } }) => {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const classId = parseInt(params.id);
  if (isNaN(classId)) notFound();

  const classData = await prisma.class.findUnique({
    where: { id: classId },
    include: {
      grade: true,
      supervisor: true,
      students: {
        include: {
          parent: true,
        },
        orderBy: { name: "asc" },
      },
      lessons: {
        include: {
          subject: true,
          teacher: true,
        },
        orderBy: { day: "asc" },
      },
      _count: {
        select: {
          students: true,
          lessons: true,
        },
      },
    },
  });

  if (!classData) notFound();

  const dayOrder = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];

  return (
    <div className="flex-1 p-4 flex flex-col gap-4">
      {/* Back Button */}
      <Link
        href="/list/classes"
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors w-fit"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Classes
      </Link>

      {/* Header Card */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">
                {classData.name}
              </h1>
              {role === "admin" && (
                <div className="flex items-center gap-1">
                  <FormContainer table="class" type="update" data={classData} />
                  <FormContainer
                    table="class"
                    type="delete"
                    id={classData.id}
                  />
                </div>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Grade {classData.grade.level}
            </p>
          </div>

          {/* Stats */}
          <div className="flex gap-4">
            <div className="flex items-center gap-2 bg-blue-50 rounded-lg px-4 py-2">
              <Users className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-lg font-bold text-gray-900">
                  {classData._count.students}
                  <span className="text-sm text-gray-400 font-normal">
                    /{classData.capacity}
                  </span>
                </p>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                  Students
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-purple-50 rounded-lg px-4 py-2">
              <BookOpen className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-lg font-bold text-gray-900">
                  {classData._count.lessons}
                </p>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                  Lessons
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Supervisor */}
        {classData.supervisor && (
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
              {classData.supervisor.img ? (
                <Image
                  src={classData.supervisor.img}
                  alt=""
                  width={40}
                  height={40}
                  className="rounded-full object-cover"
                />
              ) : (
                <GraduationCap className="w-5 h-5 text-gray-500" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">
                {classData.supervisor.name} {classData.supervisor.surname}
              </p>
              <p className="text-xs text-gray-400">Class Supervisor</p>
            </div>
          </div>
        )}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Students List */}
        <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" />
            Students ({classData.students.length})
          </h2>
          {classData.students.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">
              No students enrolled in this class.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-2 px-3 text-xs text-gray-500 font-semibold uppercase tracking-wider">
                      Name
                    </th>
                    <th className="text-left py-2 px-3 text-xs text-gray-500 font-semibold uppercase tracking-wider hidden md:table-cell">
                      Parent
                    </th>
                    <th className="text-left py-2 px-3 text-xs text-gray-500 font-semibold uppercase tracking-wider hidden md:table-cell">
                      Phone
                    </th>
                    <th className="text-left py-2 px-3 text-xs text-gray-500 font-semibold uppercase tracking-wider">
                      Sex
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {classData.students.map((student) => (
                    <tr
                      key={student.id}
                      className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                            {student.img ? (
                              <Image
                                src={student.img}
                                alt=""
                                width={28}
                                height={28}
                                className="rounded-full object-cover"
                              />
                            ) : (
                              <User className="w-3.5 h-3.5 text-gray-400" />
                            )}
                          </div>
                          <span className="font-medium text-gray-800">
                            {student.name} {student.surname}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-gray-500 hidden md:table-cell">
                        {student.parent.name} {student.parent.surname}
                      </td>
                      <td className="py-2.5 px-3 text-gray-500 hidden md:table-cell">
                        {student.phone || student.parent.phone || "—"}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded ${
                            student.sex === "MALE"
                              ? "bg-blue-50 text-blue-600"
                              : "bg-pink-50 text-pink-600"
                          }`}
                        >
                          {student.sex}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Schedule / Lessons */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-purple-500" />
            Schedule
          </h2>
          {classData.lessons.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">
              No lessons scheduled.
            </p>
          ) : (
            <div className="space-y-3">
              {dayOrder.map((day) => {
                const dayLessons = classData.lessons.filter(
                  (l) => l.day === day,
                );
                if (dayLessons.length === 0) return null;
                return (
                  <div key={day}>
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                      {day}
                    </h3>
                    <div className="space-y-1">
                      {dayLessons.map((lesson) => (
                        <div
                          key={lesson.id}
                          className="p-2.5 rounded-lg bg-gray-50 border border-gray-100"
                        >
                          <p className="text-sm font-semibold text-gray-800">
                            {lesson.subject.name}
                          </p>
                          <p className="text-[10px] text-gray-400">
                            {lesson.teacher.name} {lesson.teacher.surname} •{" "}
                            {new Date(lesson.startTime).toLocaleTimeString(
                              "en-US",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )}{" "}
                            -{" "}
                            {new Date(lesson.endTime).toLocaleTimeString(
                              "en-US",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClassDetailPage;
