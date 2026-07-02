import FormContainer from "@/components/FormContainer";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Users, Megaphone } from "lucide-react";

const AnnouncementDetailPage = async ({ params }: { params: { id: string } }) => {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const announcement = await prisma.announcement.findUnique({
    where: { id: parseInt(params.id) },
    include: { class: true },
  });

  if (!announcement) return notFound();

  return (
    <div className="flex-1 p-4 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/list/announcements"
            className="flex items-center w-8 h-8 justify-center bg-white rounded-full hover:bg-gray-100 transition-colors border border-gray-200"
          >
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-gray-800">Announcement</h1>
            <p className="text-xs text-gray-400">{announcement.title}</p>
          </div>
        </div>
        {role === "admin" && (
          <div className="flex items-center gap-2">
            <FormContainer table="announcement" type="update" data={announcement} />
            <FormContainer table="announcement" type="delete" id={announcement.id} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main content */}
        <div className="lg:col-span-2 bg-white rounded-xl p-5 border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <Megaphone className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-800">{announcement.title}</h2>
          </div>

          <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-lg leading-relaxed">
            {announcement.description || "No description provided."}
          </p>
        </div>

        {/* Side info */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 space-y-4">
          <div className="flex items-start gap-2">
            <Calendar className="w-4 h-4 text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs text-gray-400">Date</p>
              <p className="text-sm font-medium text-gray-700">
                {new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(announcement.date)}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Users className="w-4 h-4 text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs text-gray-400">Audience</p>
              <p className="text-sm font-medium text-gray-700">
                {announcement.class?.name || "All Classes (School-wide)"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementDetailPage;
