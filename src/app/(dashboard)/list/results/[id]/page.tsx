import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Award, BookOpen, Users, Calendar, FileText } from "lucide-react";
import FormContainer from "@/components/FormContainer";

const ResultDetailPage = async ({ params }: { params: { id: string } }) => {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const result = await prisma.result.findUnique({
    where: { id: parseInt(params.id) },
    include: {
      student: {
        include: {
          class: true,
          grade: true,
        },
      },
      exam: {
        include: {
          lesson: {
            include: {
              subject: true,
              teacher: true,
              class: true,
            },
          },
        },
      },
      assignment: {
        include: {
          lesson: {
            include: {
              subject: true,
              teacher: true,
              class: true,
            },
          },
        },
      },
    },
  });

  if (!result) return notFound();

  const assessment = result.exam || result.assignment;
  const isExam = !!result.exam;
  const lesson = assessment?.lesson;

  return (
    <div className="flex-1 p-4 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/list/results"
            className="flex items-center w-8 h-8 justify-center bg-white rounded-full hover:bg-gray-100 transition-colors border border-gray-200"
          >
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-gray-800">Result Details</h1>
            <p className="text-xs text-gray-400">
              {assessment?.title || "Result"} - {result.student.name} {result.student.surname}
            </p>
          </div>
        </div>
        {(role === "admin" || role === "teacher") && (
          <div className="flex items-center gap-2">
            <FormContainer table="result" type="update" data={result} />
            <FormContainer table="result" type="delete" id={result.id} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Score Card */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 flex flex-col items-center justify-center">
          <Award className="w-10 h-10 text-blue-600 mb-3" />
          <p className="text-4xl font-bold text-gray-800">{result.score}</p>
          {isExam && result.exam?.maxScore && (
            <p className="text-sm text-gray-400">out of {result.exam.maxScore}</p>
          )}
          <div className="mt-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-600">
            {isExam ? "Exam" : "Assignment"}
          </div>
        </div>

        {/* Details */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 space-y-4">
          <h2 className="font-bold text-gray-800 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            Details
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-start gap-2">
              <Users className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-400">Student</p>
                <p className="text-sm font-medium text-gray-700">
                  {result.student.name} {result.student.surname}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <BookOpen className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-400">Class</p>
                <p className="text-sm font-medium text-gray-700">
                  {result.student.class.name}
                </p>
              </div>
            </div>
            {lesson && (
              <>
                <div className="flex items-start gap-2">
                  <BookOpen className="w-4 h-4 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-400">Subject</p>
                    <p className="text-sm font-medium text-gray-700">
                      {lesson.subject.name}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Users className="w-4 h-4 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-400">Teacher</p>
                    <p className="text-sm font-medium text-gray-700">
                      {lesson.teacher.name} {lesson.teacher.surname}
                    </p>
                  </div>
                </div>
              </>
            )}
            <div className="flex items-start gap-2">
              <Calendar className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-400">Date</p>
                <p className="text-sm font-medium text-gray-700">
                  {assessment && new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
                    isExam ? result.exam!.startTime : result.assignment!.startDate
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <FileText className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-400">Assessment</p>
                <p className="text-sm font-medium text-gray-700">
                  {assessment?.title}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultDetailPage;
