import FormContainer from "@/components/FormContainer";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, Users, FileText } from "lucide-react";

const SingleEventPage = async ({ params }: { params: { id: string } }) => {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const event = await prisma.event.findUnique({
    where: { id: parseInt(params.id) },
    include: { class: true },
  });

  if (!event) {
    return notFound();
  }

  return (
    <div className="flex-1 p-4 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/list/events"
            className="flex items-center w-8 h-8 justify-center bg-white rounded-full hover:bg-gray-100 transition-colors border border-gray-200"
          >
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-gray-800">Event Details</h1>
            <p className="text-xs text-gray-400">{event.title}</p>
          </div>
        </div>
        {role === "admin" && (
          <div className="flex items-center gap-2">
            <FormContainer table="event" type="update" data={event} />
            <FormContainer table="event" type="delete" id={event.id} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main Info */}
        <div className="lg:col-span-2 bg-white rounded-xl p-5 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4">{event.title}</h2>

          {event.description && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-gray-500">Description</span>
              </div>
              <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg leading-relaxed">
                {event.description}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-start gap-2">
              <Calendar className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-400">Start Time</p>
                <p className="text-sm font-medium text-gray-700">
                  {new Intl.DateTimeFormat("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(event.startTime)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-400">End Time</p>
                <p className="text-sm font-medium text-gray-700">
                  {new Intl.DateTimeFormat("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(event.endTime)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Side Info */}
        <div className="bg-white rounded-xl p-5 border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-blue-600" />
            <h3 className="font-bold text-gray-800">Audience</h3>
          </div>
          <div className="bg-blue-50 rounded-lg p-4 text-center">
            <p className="text-lg font-bold text-blue-600">
              {event.class?.name || "All Classes"}
            </p>
            <p className="text-xs text-blue-500">
              {event.class ? "Class-specific event" : "School-wide event"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleEventPage;
