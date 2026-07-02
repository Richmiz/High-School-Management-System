import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Users,
  Calendar,
  GraduationCap,
  ClipboardList,
  FileText,
} from "lucide-react";

const LessonDetailPage = async ({ params }: { params: { id: string } }) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const lesson = await prisma.lesson.findUnique({
    where: { id: parseInt(params.id) },
    include: {
      subject: true,
      class: {
        include: {
          _count: { select: { students: true } },
        },
      },
      teacher: true,
      assignments: {
        orderBy: { dueDate: "desc" },
        take: 10,
      },
      exams: {
        orderBy: { startTime: "desc" },
        take: 10,
      },
      exercises: {
        orderBy: { dueDate: "desc" },
        take: 10,
      },
      attendances: {
        orderBy: { date: "desc" },
        take: 20,
        include: {
          student: { select: { name: true, surname: true } },
        },
      },
    },
  });

  if (!lesson) return notFound();

  // Teacher can only view if they are assigned to this lesson
  if (role === "teacher" && lesson.teacherId !== userId) {
    return notFound();
  }

  const dayColors: Record<string, string> = {
    MONDAY: "bg-blue-100 text-blue-700",
    TUESDAY: "bg-purple-100 text-purple-700",
    WEDNESDAY: "bg-green-100 text-green-700",
    THURSDAY: "bg-orange-100 text-orange-700",
    FRIDAY: "bg-red-100 text-red-700",
  };

  return (
    <div className="flex-1 m-4 mt-0 space-y-6">
      {/* Back Link */}
      <Link
        href="/list/lessons"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Lessons
      </Link>

      {/* Header Card */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{lesson.name}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {lesson.subject.name} — {lesson.class.name}
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${dayColors[lesson.day] || "bg-gray-100 text-gray-600"}`}
            >
              {lesson.day}
            </span>
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <Clock className="w-4 h-4" />
              {new Date(lesson.startTime).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
              })}{" "}
              -{" "}
              {new Date(lesson.endTime).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <GraduationCap className="w-5 h-5 text-blue-500" />
            <div>
              <p className="text-xs text-gray-400">Teacher</p>
              <p className="text-sm font-semibold text-gray-800">
                {lesson.teacher.name} {lesson.teacher.surname}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <BookOpen className="w-5 h-5 text-green-500" />
            <div>
              <p className="text-xs text-gray-400">Subject</p>
              <p className="text-sm font-semibold text-gray-800">
                {lesson.subject.name}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <Users className="w-5 h-5 text-purple-500" />
            <div>
              <p className="text-xs text-gray-400">Class</p>
              <p className="text-sm font-semibold text-gray-800">
                {lesson.class.name} ({lesson.class._count.students} students)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Assignments */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <ClipboardList className="w-5 h-5 text-blue-500" />
            <h2 className="font-bold text-gray-800">
              Assignments ({lesson.assignments.length})
            </h2>
          </div>
          {lesson.assignments.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">
              No assignments yet
            </p>
          ) : (
            <div className="space-y-2">
              {lesson.assignments.map((a) => (
                <Link
                  key={a.id}
                  href={`/list/assignments/${a.id}`}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-blue-50 transition-colors group"
                >
                  <p className="text-sm font-medium text-gray-700 group-hover:text-blue-700">
                    {a.title}
                  </p>
                  <p className="text-xs text-gray-400">
                    Due: {new Date(a.dueDate).toLocaleDateString()}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Exams */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-red-500" />
            <h2 className="font-bold text-gray-800">
              Exams ({lesson.exams.length})
            </h2>
          </div>
          {lesson.exams.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">
              No exams yet
            </p>
          ) : (
            <div className="space-y-2">
              {lesson.exams.map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <p className="text-sm font-medium text-gray-700">{e.title}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(e.startTime).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Exercises */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-green-500" />
            <h2 className="font-bold text-gray-800">
              Exercises ({lesson.exercises.length})
            </h2>
          </div>
          {lesson.exercises.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">
              No exercises yet
            </p>
          ) : (
            <div className="space-y-2">
              {lesson.exercises.map((ex) => (
                <Link
                  key={ex.id}
                  href={`/list/exercises/${ex.id}`}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-green-50 transition-colors group"
                >
                  <p className="text-sm font-medium text-gray-700 group-hover:text-green-700">
                    {ex.title}
                  </p>
                  <p className="text-xs text-gray-400">
                    Due: {new Date(ex.dueDate).toLocaleDateString()}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Attendance */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-orange-500" />
            <h2 className="font-bold text-gray-800">
              Recent Attendance ({lesson.attendances.length})
            </h2>
          </div>
          {lesson.attendances.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">
              No attendance records
            </p>
          ) : (
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {lesson.attendances.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <p className="text-sm text-gray-700">
                    {att.student.name} {att.student.surname}
                  </p>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${att.present ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                    >
                      {att.present ? "Present" : "Absent"}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(att.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LessonDetailPage;
