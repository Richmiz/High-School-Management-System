import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ArrowLeft, Mail, Phone, MapPin, Calendar, BookOpen, Users, Shield, GraduationCap } from "lucide-react";
import Link from "next/link";
import prisma from "@/lib/prisma";
import Image from "next/image";

const ProfilePage = async () => {
  const user = await currentUser();
  if (!user) redirect("/");

  const role = user.publicMetadata.role as string;

  // Fetch role-specific data
  let roleData: any = null;

  switch (role) {
    case "admin":
      const [totalStudents, totalTeachers, totalClasses, totalParents] = await prisma.$transaction([
        prisma.student.count(),
        prisma.teacher.count(),
        prisma.class.count(),
        prisma.parent.count(),
      ]);
      roleData = { totalStudents, totalTeachers, totalClasses, totalParents };
      break;
    case "teacher":
      const teacher = await prisma.teacher.findUnique({
        where: { id: user.id },
        include: {
          subjects: true,
          lessons: {
            include: { class: true, subject: true },
          },
          classes: true,
        },
      });
      roleData = teacher;
      break;
    case "student":
      const student = await prisma.student.findUnique({
        where: { id: user.id },
        include: {
          class: true,
          grade: true,
          parent: true,
        },
      });
      roleData = student;
      break;
    case "parent":
      const parent = await prisma.parent.findUnique({
        where: { id: user.id },
        include: {
          students: {
            include: { class: true, grade: true },
          },
        },
      });
      roleData = parent;
      break;
  }

  const roleBadgeColors: Record<string, string> = {
    admin: "bg-red-50 text-red-600",
    teacher: "bg-blue-50 text-blue-600",
    student: "bg-green-50 text-green-600",
    parent: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="flex-1 p-4 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href={`/${role}`}
          className="flex items-center w-8 h-8 justify-center bg-white rounded-full hover:bg-gray-100 transition-colors border border-gray-200"
        >
          <ArrowLeft className="w-4 h-4 text-gray-600" />
        </Link>
        <div>
          <h1 className="text-lg font-bold text-gray-800">My Profile</h1>
          <p className="text-xs text-gray-400">
            View your account information
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Profile Card */}
        <div className="bg-white rounded-xl p-6 border border-gray-100 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-gray-100 overflow-hidden mb-4">
            {user.imageUrl ? (
              <Image src={user.imageUrl} alt="avatar" width={80} height={80} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-blue-100 text-blue-600 text-2xl font-bold">
                {user.firstName?.[0]}{user.lastName?.[0]}
              </div>
            )}
          </div>
          <h2 className="text-lg font-bold text-gray-800">
            {user.firstName} {user.lastName}
          </h2>
          <p className="text-sm text-gray-400 mb-2">@{user.username}</p>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${roleBadgeColors[role] || "bg-gray-50 text-gray-600"}`}>
            {role}
          </span>

          <div className="mt-6 w-full space-y-3 text-left">
            {user.emailAddresses?.[0]?.emailAddress && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="truncate">{user.emailAddresses[0].emailAddress}</span>
              </div>
            )}
            {roleData?.phone && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone className="w-4 h-4 text-gray-400" />
                <span>{roleData.phone}</span>
              </div>
            )}
            {roleData?.address && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span>{roleData.address}</span>
              </div>
            )}
            {roleData?.birthday && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>{new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(roleData.birthday)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Role-specific info */}
        <div className="lg:col-span-2 space-y-4">
          {/* Admin Stats */}
          {role === "admin" && roleData && (
            <div className="bg-white rounded-xl p-5 border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Shield className="w-4 h-4 text-red-600" />
                School Overview
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-blue-600">{roleData.totalStudents}</p>
                  <p className="text-xs text-blue-500">Students</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-green-600">{roleData.totalTeachers}</p>
                  <p className="text-xs text-green-500">Teachers</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-purple-600">{roleData.totalClasses}</p>
                  <p className="text-xs text-purple-500">Classes</p>
                </div>
                <div className="bg-amber-50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-amber-600">{roleData.totalParents}</p>
                  <p className="text-xs text-amber-500">Parents</p>
                </div>
              </div>
            </div>
          )}

          {/* Teacher Info */}
          {role === "teacher" && roleData && (
            <>
              <div className="bg-white rounded-xl p-5 border border-gray-100">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                  Subjects
                </h3>
                <div className="flex flex-wrap gap-2">
                  {roleData.subjects?.map((s: any) => (
                    <span key={s.id} className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium">
                      {s.name}
                    </span>
                  ))}
                  {(!roleData.subjects || roleData.subjects.length === 0) && (
                    <p className="text-sm text-gray-400">No subjects assigned</p>
                  )}
                </div>
              </div>
              <div className="bg-white rounded-xl p-5 border border-gray-100">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600" />
                  Classes Supervised
                </h3>
                <div className="flex flex-wrap gap-2">
                  {roleData.classes?.map((c: any) => (
                    <span key={c.id} className="px-3 py-1.5 bg-green-50 text-green-600 rounded-lg text-sm font-medium">
                      {c.name}
                    </span>
                  ))}
                  {(!roleData.classes || roleData.classes.length === 0) && (
                    <p className="text-sm text-gray-400">No classes supervised</p>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Student Info */}
          {role === "student" && roleData && (
            <div className="bg-white rounded-xl p-5 border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-green-600" />
                Academic Information
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Class</p>
                  <p className="text-sm font-semibold text-gray-700">{roleData.class?.name || "-"}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Grade</p>
                  <p className="text-sm font-semibold text-gray-700">Grade {roleData.grade?.level || "-"}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Parent</p>
                  <p className="text-sm font-semibold text-gray-700">{roleData.parent?.name || "-"}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Blood Type</p>
                  <p className="text-sm font-semibold text-gray-700">{roleData.bloodType || "-"}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Sex</p>
                  <p className="text-sm font-semibold text-gray-700 capitalize">{roleData.sex?.toLowerCase() || "-"}</p>
                </div>
              </div>
            </div>
          )}

          {/* Parent Info */}
          {role === "parent" && roleData && (
            <div className="bg-white rounded-xl p-5 border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-600" />
                Children
              </h3>
              {roleData.students?.length > 0 ? (
                <div className="space-y-3">
                  {roleData.students.map((s: any) => (
                    <div key={s.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-sm font-semibold text-gray-700">{s.name} {s.surname}</p>
                        <p className="text-xs text-gray-400">{s.class?.name} - Grade {s.grade?.level}</p>
                      </div>
                      <Link
                        href={`/list/students/${s.id}`}
                        className="text-xs text-blue-600 font-medium hover:underline"
                      >
                        View
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">No children registered</p>
              )}
            </div>
          )}

          {/* Quick Links */}
          <div className="bg-white rounded-xl p-5 border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4">Quick Links</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              <Link href="/settings" className="p-3 bg-gray-50 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors text-center font-medium">
                Settings
              </Link>
              {(role === "admin" || role === "teacher") && (
                <Link href="/list/students" className="p-3 bg-gray-50 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors text-center font-medium">
                  Students
                </Link>
              )}
              <Link href="/list/announcements" className="p-3 bg-gray-50 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors text-center font-medium">
                Announcements
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
