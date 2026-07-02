"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, CheckCircle, XCircle, Users } from "lucide-react";
import { createBulkAttendance } from "@/lib/actions";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

type Lesson = {
  id: number;
  name: string;
  day: string;
  subject: { name: string };
  class: {
    id: number;
    name: string;
    students: { id: string; name: string; surname: string }[];
  };
};

const BulkAttendanceClient = ({ lessons }: { lessons: Lesson[] }) => {
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendance, setAttendance] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const selectedLesson = lessons.find((l) => l.id === selectedLessonId);
  const students = selectedLesson?.class.students || [];

  const handleLessonChange = (lessonId: number) => {
    setSelectedLessonId(lessonId);
    const lesson = lessons.find((l) => l.id === lessonId);
    if (lesson) {
      const initial: Record<string, boolean> = {};
      lesson.class.students.forEach((s) => {
        initial[s.id] = true;
      });
      setAttendance(initial);
    }
  };

  const toggleStudent = (studentId: string) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: !prev[studentId],
    }));
  };

  const markAll = (present: boolean) => {
    const updated: Record<string, boolean> = {};
    students.forEach((s) => {
      updated[s.id] = present;
    });
    setAttendance(updated);
  };

  const handleSubmit = async () => {
    if (!selectedLessonId || !date) return;

    setSubmitting(true);
    try {
      const records = Object.entries(attendance).map(([studentId, present]) => ({
        studentId,
        present,
      }));

      const result = await createBulkAttendance({
        lessonId: selectedLessonId,
        date,
        records,
      });

      if (result.success) {
        toast.success("Attendance saved successfully!");
        router.push("/list/attendance");
      } else {
        toast.error(result.message || "Failed to save attendance");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const presentCount = Object.values(attendance).filter(Boolean).length;
  const absentCount = students.length - presentCount;

  return (
    <div className="flex-1 p-4 flex flex-col gap-4 max-w-4xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/list/attendance"
            className="flex items-center w-8 h-8 justify-center bg-white rounded-full hover:bg-gray-100 transition-colors border border-gray-200"
          >
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-gray-800">Take Attendance</h1>
            <p className="text-xs text-gray-400">
              Select a lesson and mark student attendance
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-xl p-5 border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-gray-500">Lesson</label>
            <select
              className="px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              value={selectedLessonId || ""}
              onChange={(e) => handleLessonChange(Number(e.target.value))}
            >
              <option value="">Select a lesson</option>
              {lessons.map((lesson) => (
                <option key={lesson.id} value={lesson.id}>
                  {lesson.name} - {lesson.subject.name} ({lesson.class.name}) - {lesson.day}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-gray-500">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Student List */}
      {selectedLesson && students.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          {/* Stats & Quick Actions */}
          <div className="px-5 py-4 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-600">
                  {students.length} students
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-green-600">
                  <CheckCircle className="w-3.5 h-3.5" /> {presentCount} present
                </span>
                <span className="flex items-center gap-1 text-red-500">
                  <XCircle className="w-3.5 h-3.5" /> {absentCount} absent
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => markAll(true)}
                className="text-xs px-3 py-1.5 rounded-md bg-green-50 text-green-600 hover:bg-green-100 font-medium transition-colors"
              >
                All Present
              </button>
              <button
                onClick={() => markAll(false)}
                className="text-xs px-3 py-1.5 rounded-md bg-red-50 text-red-500 hover:bg-red-100 font-medium transition-colors"
              >
                All Absent
              </button>
            </div>
          </div>

          {/* Student Rows */}
          <div className="divide-y divide-gray-100">
            {students.map((student, idx) => (
              <div
                key={student.id}
                className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => toggleStudent(student.id)}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-6">{idx + 1}</span>
                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      {student.name} {student.surname}
                    </p>
                  </div>
                </div>
                <button
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    attendance[student.id]
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-600"
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleStudent(student.id);
                  }}
                >
                  {attendance[student.id] ? (
                    <>
                      <CheckCircle className="w-3.5 h-3.5" /> Present
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5" /> Absent
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedLesson && students.length === 0 && (
        <div className="bg-white rounded-xl p-8 border border-gray-100 text-center">
          <p className="text-sm text-gray-400">No students found in this class.</p>
        </div>
      )}

      {/* Submit */}
      {selectedLesson && students.length > 0 && (
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Check className="w-4 h-4" />
          {submitting ? "Saving..." : "Save Attendance"}
        </button>
      )}
    </div>
  );
};

export default BulkAttendanceClient;
