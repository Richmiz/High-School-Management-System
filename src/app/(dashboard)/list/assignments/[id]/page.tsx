import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Calendar, Clock, BookOpen } from "lucide-react";
import FormContainer from "@/components/FormContainer";

const AssignmentDetailPage = async ({ params }: { params: { id: string } }) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const assignment = await prisma.assignment.findUnique({
    where: { id: parseInt(params.id) },
    include: {
      lesson: {
        include: {
          subject: true,
          class: true,
          teacher: true,
        },
      },
      questions: {
        orderBy: { orderIndex: "asc" },
      },
    },
  });

  if (!assignment) return notFound();

  const canEdit = role === "admin" || role === "teacher";

  return (
    <div className="flex-1 m-4 mt-0 space-y-6">
      {/* Back Link */}
      <Link
        href="/list/assignments"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Assignments
      </Link>

      {/* Header Card */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {assignment.title}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {assignment.lesson.subject.name} — {assignment.lesson.class.name}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              Teacher: {assignment.lesson.teacher.name}{" "}
              {assignment.lesson.teacher.surname}
            </p>
          </div>
          {canEdit && (
            <div className="flex items-center gap-2 self-start">
              <FormContainer
                table="assignment"
                type="update"
                data={assignment}
              />
              <FormContainer
                table="assignment"
                type="delete"
                id={assignment.id}
              />
            </div>
          )}
        </div>

        {/* Info Row */}
        <div className="flex flex-wrap gap-4 mt-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4 text-blue-500" />
            Start:{" "}
            {new Date(assignment.startDate).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="w-4 h-4 text-red-500" />
            Due:{" "}
            {new Date(assignment.dueDate).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        </div>

        {/* Description */}
        {assignment.description && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-400 mb-1">Description</p>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">
              {assignment.description}
            </p>
          </div>
        )}
      </div>

      {/* Questions */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-5 h-5 text-blue-500" />
          <h2 className="font-bold text-gray-800">
            Questions ({assignment.questions.length})
          </h2>
        </div>

        {assignment.questions.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">
            No questions added to this assignment yet.
          </p>
        ) : (
          <div className="space-y-4">
            {assignment.questions.map((q, idx) => (
              <div
                key={q.id}
                className="p-4 bg-gray-50 rounded-lg border border-gray-100"
              >
                <div className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div className="flex-1">
                    {q.questionText && (
                      <p className="text-sm text-gray-800 whitespace-pre-wrap">
                        {q.questionText}
                      </p>
                    )}
                    {q.questionImage && (
                      <div
                        className={`${q.questionText ? "mt-3" : ""} relative w-full max-w-lg`}
                      >
                        {!q.questionText && (
                          <p className="text-xs text-gray-400 mb-1">
                            Image question:
                          </p>
                        )}
                        <Image
                          src={q.questionImage}
                          alt={`Question ${idx + 1}`}
                          width={600}
                          height={400}
                          className="rounded-lg border border-gray-200 object-contain"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignmentDetailPage;
