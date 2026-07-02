import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, MapPin, FileText, Award, Calendar, Users, BookOpen } from "lucide-react";
import FormContainer from "@/components/FormContainer";

const ExamDetailPage = async ({ params }: { params: { id: string } }) => {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const exam = await prisma.exam.findUnique({
    where: { id: parseInt(params.id) },
    include: {
      lesson: {
        include: {
          subject: true,
          class: true,
          teacher: true,
        },
      },
      results: {
        include: {
          student: true,
        },
        orderBy: { score: "desc" },
      },
    },
  });

  if (!exam) return notFound();

  const avgScore = exam.results.length > 0
    ? Math.round(exam.results.reduce((sum, r) => sum + r.score, 0) / exam.results.length)
    : null;

  const highestScore = exam.results.length > 0 ? Math.max(...exam.results.map(r => r.score)) : null;
  const lowestScore = exam.results.length > 0 ? Math.min(...exam.results.map(r => r.score)) : null;

  return (
    <div className="flex-1 p-4 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/list/exams"
            className="flex items-center w-8 h-8 justify-center bg-white rounded-full hover:bg-gray-100 transition-colors border border-gray-200"
          >
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-gray-800">{exam.title}</h1>
            <p className="text-xs text-gray-400">
              {exam.lesson.subject.name} - {exam.lesson.class.name}
            </p>
          </div>
        </div>
        {(role === "admin" || role === "teacher") && (
          <div className="flex items-center gap-2">
            <FormContainer table="exam" type="update" data={exam} />
            <FormContainer table="exam" type="delete" data={exam} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Exam Info */}
        <div className="lg:col-span-2 bg-white rounded-xl p-5 border border-gray-100">
          <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            Exam Details
          </h2>

          {exam.description && (
            <p className="text-sm text-gray-600 mb-4 bg-gray-50 p-3 rounded-lg">
              {exam.description}
            </p>
          )}

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="flex items-start gap-2">
              <Calendar className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-400">Start</p>
                <p className="text-sm font-medium text-gray-700">
                  {new Intl.DateTimeFormat("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(exam.startTime)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Calendar className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-400">End</p>
                <p className="text-sm font-medium text-gray-700">
                  {new Intl.DateTimeFormat("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(exam.endTime)}
                </p>
              </div>
            </div>
            {exam.duration && (
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-400">Duration</p>
                  <p className="text-sm font-medium text-gray-700">{exam.duration} minutes</p>
                </div>
              </div>
            )}
            {exam.maxScore && (
              <div className="flex items-start gap-2">
                <Award className="w-4 h-4 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-400">Max Score</p>
                  <p className="text-sm font-medium text-gray-700">{exam.maxScore}</p>
                </div>
              </div>
            )}
            {exam.location && (
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-400">Location</p>
                  <p className="text-sm font-medium text-gray-700">{exam.location}</p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-2">
              <BookOpen className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-400">Subject</p>
                <p className="text-sm font-medium text-gray-700">{exam.lesson.subject.name}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Users className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-400">Teacher</p>
                <p className="text-sm font-medium text-gray-700">
                  {exam.lesson.teacher.name} {exam.lesson.teacher.surname}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white rounded-xl p-5 border border-gray-100">
          <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Award className="w-4 h-4 text-blue-600" />
            Statistics
          </h2>
          <div className="space-y-4">
            <div className="bg-blue-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-blue-600">{exam.results.length}</p>
              <p className="text-xs text-blue-500">Results Submitted</p>
            </div>
            {avgScore !== null && (
              <div className="bg-emerald-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-emerald-600">{avgScore}{exam.maxScore ? `/${exam.maxScore}` : ""}</p>
                <p className="text-xs text-emerald-500">Average Score</p>
              </div>
            )}
            {highestScore !== null && (
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-green-600">{highestScore}</p>
                  <p className="text-xs text-green-500">Highest</p>
                </div>
                <div className="bg-red-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-red-600">{lowestScore}</p>
                  <p className="text-xs text-red-500">Lowest</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-xl p-5 border border-gray-100">
        <h2 className="font-bold text-gray-800 mb-4">Results</h2>
        {exam.results.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-gray-500">
                  <th className="pb-3 font-medium">#</th>
                  <th className="pb-3 font-medium">Student</th>
                  <th className="pb-3 font-medium">Score</th>
                  {exam.maxScore && <th className="pb-3 font-medium">Percentage</th>}
                </tr>
              </thead>
              <tbody>
                {exam.results.map((result, idx) => (
                  <tr key={result.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 text-gray-400">{idx + 1}</td>
                    <td className="py-3 font-medium text-gray-700">
                      {result.student.name} {result.student.surname}
                    </td>
                    <td className="py-3">
                      <span className={`font-semibold ${
                        exam.maxScore && result.score >= exam.maxScore * 0.5
                          ? "text-green-600"
                          : "text-red-600"
                      }`}>
                        {result.score}{exam.maxScore ? `/${exam.maxScore}` : ""}
                      </span>
                    </td>
                    {exam.maxScore && (
                      <td className="py-3 text-gray-600">
                        {Math.round((result.score / exam.maxScore) * 100)}%
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-8">No results submitted yet.</p>
        )}
      </div>
    </div>
  );
};

export default ExamDetailPage;
