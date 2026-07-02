import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Calendar, Clock, BookOpen } from "lucide-react";
import FormContainer from "@/components/FormContainer";

const ExerciseDetailPage = async ({ params }: { params: { id: string } }) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const exercise = await prisma.exercise.findUnique({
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

  if (!exercise) return notFound();

  const canEdit = role === "admin" || role === "teacher";

  return (
    <div className="flex-1 m-4 mt-0 space-y-6">
      {/* Back Link */}
      <Link
        href="/list/exercises"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Exercises
      </Link>

      {/* Header Card */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {exercise.title}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {exercise.lesson.subject.name} — {exercise.lesson.class.name}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              Teacher: {exercise.lesson.teacher.name}{" "}
              {exercise.lesson.teacher.surname}
            </p>
          </div>
          {canEdit && (
            <div className="flex items-center gap-2 self-start">
              <FormContainer table="exercise" type="update" data={exercise} />
              <FormContainer table="exercise" type="delete" id={exercise.id} />
            </div>
          )}
        </div>

        {/* Info Row */}
        <div className="flex flex-wrap gap-4 mt-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4 text-blue-500" />
            Start:{" "}
            {new Date(exercise.startDate).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="w-4 h-4 text-red-500" />
            Due:{" "}
            {new Date(exercise.dueDate).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        </div>

        {/* Description */}
        {exercise.description && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-400 mb-1">Description</p>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">
              {exercise.description}
            </p>
          </div>
        )}
      </div>

      {/* Questions */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-5 h-5 text-green-500" />
          <h2 className="font-bold text-gray-800">
            Questions ({exercise.questions.length})
          </h2>
        </div>

        {exercise.questions.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">
            No questions added to this exercise yet.
          </p>
        ) : (
          <div className="space-y-4">
            {exercise.questions.map((q: any, idx: number) => (
              <div
                key={q.id}
                className="p-4 bg-gray-50 rounded-lg border border-gray-100"
              >
                <div className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-7 h-7 rounded-full bg-green-100 text-green-700 text-xs font-bold flex items-center justify-center">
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

export default ExerciseDetailPage;
