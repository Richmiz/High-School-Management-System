"use client";

import { getClassData, bulkCreateResults } from "@/lib/actions";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import Image from "next/image";

type Option = {
  id: number | string;
  name?: string;
  title?: string;
  surname?: string;
};

const ResultInputForm = ({
  classes,
  currentUserId,
  role,
}: {
  classes: { id: number; name: string }[];
  currentUserId: string;
  role: string;
}) => {
  const router = useRouter();
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [exams, setExams] = useState<Option[]>([]);
  const [assignments, setAssignments] = useState<Option[]>([]);
  const [students, setStudents] = useState<
    { id: string; name: string; surname: string }[]
  >([]);

  const [selectedExamId, setSelectedExamId] = useState<string>("");
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>("");

  // Local state for scores: { [studentId]: score }
  const [scores, setScores] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Fetch class data when class is selected
  useEffect(() => {
    if (!selectedClassId) {
      setExams([]);
      setAssignments([]);
      setStudents([]);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getClassData(parseInt(selectedClassId));
        setExams(data.exams);
        setAssignments(data.assignments);
        setStudents(data.students);

        // Reset selections
        setSelectedExamId("");
        setSelectedAssignmentId("");
        setScores({});
      } catch (err) {
        toast.error("Failed to load class data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedClassId]);

  const handleScoreChange = (studentId: string, value: string) => {
    setScores((prev) => ({ ...prev, [studentId]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExamId && !selectedAssignmentId) {
      toast.error("Please select an exam or assignment");
      return;
    }

    setSubmitting(true);

    // Convert scores to array
    const resultsToSubmit = Object.entries(scores)
      .filter(([_, score]) => score !== "")
      .map(([studentId, score]) => ({
        studentId,
        score: parseInt(score),
      }));

    if (resultsToSubmit.length === 0) {
      toast.warning("No scores entered");
      setSubmitting(false);
      return;
    }

    try {
      const payload = {
        results: resultsToSubmit,
        ...(selectedExamId ? { examId: parseInt(selectedExamId) } : {}),
        ...(selectedAssignmentId
          ? { assignmentId: parseInt(selectedAssignmentId) }
          : {}),
      };

      const customState = { success: false, error: false };
      const response = await bulkCreateResults(customState, payload);

      if (response.success) {
        toast.success("Results saved successfully!");
        setScores({});
        router.refresh();
      } else {
        toast.error(response.message || "Failed to save results");
      }
    } catch (err) {
      toast.error("An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  const isExamSelected = !!selectedExamId;
  const isAssignmentSelected = !!selectedAssignmentId;

  return (
    <div className="bg-white rounded-md">
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Class Select */}
          <div className="flex flex-col gap-2 w-full md:w-1/3">
            <label className="text-sm font-medium text-gray-700">Class</label>
            <select
              className="p-2 ring-[1.5px] ring-gray-300 rounded-md text-sm"
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
            >
              <option value="">Select a class</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Type Select (Exam or Assignment) */}
          <div className="flex flex-col gap-2 w-full md:w-1/3">
            <label className="text-sm font-medium text-gray-700">
              Exam (Optional)
            </label>
            <select
              className="p-2 ring-[1.5px] ring-gray-300 rounded-md text-sm"
              value={selectedExamId}
              onChange={(e) => {
                setSelectedExamId(e.target.value);
                if (e.target.value) setSelectedAssignmentId("");
              }}
              disabled={!selectedClassId || loading}
            >
              <option value="">Select an exam</option>
              {exams.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2 w-full md:w-1/3">
            <label className="text-sm font-medium text-gray-700">
              Assignment (Optional)
            </label>
            <select
              className="p-2 ring-[1.5px] ring-gray-300 rounded-md text-sm"
              value={selectedAssignmentId}
              onChange={(e) => {
                setSelectedAssignmentId(e.target.value);
                if (e.target.value) setSelectedExamId("");
              }}
              disabled={!selectedClassId || loading}
            >
              <option value="">Select an assignment</option>
              {assignments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Students List */}
        {selectedClassId && (selectedExamId || selectedAssignmentId) && (
          <div className="mt-4">
            <h3 className="font-semibold text-gray-700 mb-4">Enter Scores</h3>
            {loading ? (
              <p className="text-gray-500">Loading students...</p>
            ) : students.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {students.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-700">
                        {student.name} {student.surname}
                      </span>
                      <span className="text-xs text-gray-400">
                        {student.id}
                      </span>
                    </div>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="w-20 p-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-200 outline-none"
                      placeholder="Score"
                      value={scores[student.id] || ""}
                      onChange={(e) =>
                        handleScoreChange(student.id, e.target.value)
                      }
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No students found in this class.</p>
            )}
          </div>
        )}

        <div className="flex justify-end mt-4">
          <button
            type="submit"
            disabled={submitting || (!selectedExamId && !selectedAssignmentId)}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {submitting && (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            )}
            Save Results
          </button>
        </div>
      </form>
    </div>
  );
};

export default ResultInputForm;
