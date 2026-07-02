"use client";

import Image from "next/image";
import { Dispatch, SetStateAction, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  deleteClass,
  deleteExam,
  deleteStudent,
  deleteSubject,
  deleteTeacher,
  deleteLesson,
  deleteAssignment,
  deleteResult,
  deleteAttendance,
  deleteEvent,
  deleteAnnouncement,
  deleteParent,
  deleteGrade,
  deleteExercise,
} from "@/lib/actions";
import { deleteFee } from "@/lib/actions/finance";
import { useFormState } from "react-dom";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { FormContainerProps } from "./FormContainer";
import { X, AlertTriangle } from "lucide-react";

const deleteActionMap = {
  teacher: deleteTeacher,
  student: deleteStudent,
  subject: deleteSubject,
  class: deleteClass,
  lesson: deleteLesson,
  exam: deleteExam,
  assignment: deleteAssignment,
  result: deleteResult,
  parent: deleteParent,
  attendance: deleteAttendance,
  event: deleteEvent,
  announcement: deleteAnnouncement,
  fee: deleteFee,
  grade: deleteGrade,
  exercise: deleteExercise,
};

const TeacherForm = dynamic(() => import("./forms/TeacherForm"), {
  loading: () => <ModalLoadingSkeleton />,
});
const StudentForm = dynamic(() => import("./forms/StudentForm"), {
  loading: () => <ModalLoadingSkeleton />,
});
const SubjectForm = dynamic(() => import("./forms/SubjectForm"), {
  loading: () => <ModalLoadingSkeleton />,
});
const ClassForm = dynamic(() => import("./forms/ClassForm"), {
  loading: () => <ModalLoadingSkeleton />,
});
const ExamForm = dynamic(() => import("./forms/ExamForm"), {
  loading: () => <ModalLoadingSkeleton />,
});
const LessonForm = dynamic(() => import("./forms/LessonForm"), {
  loading: () => <ModalLoadingSkeleton />,
});
const AssignmentForm = dynamic(() => import("./forms/AssignmentForm"), {
  loading: () => <ModalLoadingSkeleton />,
});
const ResultForm = dynamic(() => import("./forms/ResultForm"), {
  loading: () => <ModalLoadingSkeleton />,
});
const AttendanceForm = dynamic(() => import("./forms/AttendanceForm"), {
  loading: () => <ModalLoadingSkeleton />,
});
const EventForm = dynamic(() => import("./forms/EventForm"), {
  loading: () => <ModalLoadingSkeleton />,
});
const AnnouncementForm = dynamic(() => import("./forms/AnnouncementForm"), {
  loading: () => <ModalLoadingSkeleton />,
});
const ParentForm = dynamic(() => import("./forms/ParentForm"), {
  loading: () => <ModalLoadingSkeleton />,
});
const FeeForm = dynamic(() => import("./forms/FeeForm"), {
  loading: () => <ModalLoadingSkeleton />,
});
const GradeForm = dynamic(() => import("./forms/GradeForm"), {
  loading: () => <ModalLoadingSkeleton />,
});
const ExerciseForm = dynamic(() => import("./forms/ExerciseForm"), {
  loading: () => <ModalLoadingSkeleton />,
});

// Loading skeleton for forms
const ModalLoadingSkeleton = () => (
  <div className="p-6 space-y-4 animate-pulse">
    <div className="h-6 bg-gray-200 rounded w-1/3" />
    <div className="h-4 bg-gray-100 rounded w-1/2" />
    <div className="grid grid-cols-2 gap-4 mt-6">
      <div className="h-10 bg-gray-100 rounded" />
      <div className="h-10 bg-gray-100 rounded" />
      <div className="h-10 bg-gray-100 rounded" />
      <div className="h-10 bg-gray-100 rounded" />
    </div>
    <div className="h-10 bg-gray-200 rounded w-full mt-4" />
  </div>
);

const tableLabels: Record<string, string> = {
  teacher: "Teacher",
  student: "Student",
  parent: "Parent",
  subject: "Subject",
  class: "Class",
  lesson: "Lesson",
  exam: "Exam",
  assignment: "Assignment",
  result: "Result",
  attendance: "Attendance",
  event: "Event",
  announcement: "Announcement",
  fee: "Fee",
  grade: "Grade",
  exercise: "Exercise",
};

const forms: {
  [key: string]: (
    setOpen: Dispatch<SetStateAction<boolean>>,
    type: "create" | "update",
    data?: any,
    relatedData?: any,
  ) => JSX.Element;
} = {
  teacher: (setOpen, type, data, relatedData) => (
    <TeacherForm
      setOpen={setOpen}
      type={type}
      data={data}
      relatedData={relatedData}
    />
  ),
  student: (setOpen, type, data, relatedData) => (
    <StudentForm
      setOpen={setOpen}
      type={type}
      data={data}
      relatedData={relatedData}
    />
  ),
  subject: (setOpen, type, data, relatedData) => (
    <SubjectForm
      setOpen={setOpen}
      type={type}
      data={data}
      relatedData={relatedData}
    />
  ),
  class: (setOpen, type, data, relatedData) => (
    <ClassForm
      setOpen={setOpen}
      type={type}
      data={data}
      relatedData={relatedData}
    />
  ),
  exam: (setOpen, type, data, relatedData) => (
    <ExamForm
      setOpen={setOpen}
      type={type}
      data={data}
      relatedData={relatedData}
    />
  ),
  lesson: (setOpen, type, data, relatedData) => (
    <LessonForm
      setOpen={setOpen}
      type={type}
      data={data}
      relatedData={relatedData}
    />
  ),
  assignment: (setOpen, type, data, relatedData) => (
    <AssignmentForm
      setOpen={setOpen}
      type={type}
      data={data}
      relatedData={relatedData}
    />
  ),
  result: (setOpen, type, data, relatedData) => (
    <ResultForm
      setOpen={setOpen}
      type={type}
      data={data}
      relatedData={relatedData}
    />
  ),
  attendance: (setOpen, type, data, relatedData) => (
    <AttendanceForm
      setOpen={setOpen}
      type={type}
      data={data}
      relatedData={relatedData}
    />
  ),
  event: (setOpen, type, data, relatedData) => (
    <EventForm
      setOpen={setOpen}
      type={type}
      data={data}
      relatedData={relatedData}
    />
  ),
  announcement: (setOpen, type, data, relatedData) => (
    <AnnouncementForm
      setOpen={setOpen}
      type={type}
      data={data}
      relatedData={relatedData}
    />
  ),
  parent: (setOpen, type, data, relatedData) => (
    <ParentForm
      setOpen={setOpen}
      type={type}
      data={data}
      relatedData={relatedData}
    />
  ),
  fee: (setOpen, type, data, relatedData) => (
    <FeeForm
      setOpen={setOpen}
      type={type}
      data={data}
      relatedData={relatedData}
    />
  ),
  grade: (setOpen, type, data, relatedData) => (
    <GradeForm
      setOpen={setOpen}
      type={type}
      data={data}
      relatedData={relatedData}
    />
  ),
  exercise: (setOpen, type, data, relatedData) => (
    <ExerciseForm
      setOpen={setOpen}
      type={type}
      data={data}
      relatedData={relatedData}
    />
  ),
};

const FormModal = ({
  table,
  type,
  data,
  id,
  relatedData,
}: FormContainerProps & { relatedData?: any }) => {
  const size = type === "create" ? "w-8 h-8" : "w-7 h-7";
  const bgColor =
    type === "create"
      ? "bg-lamaYellow"
      : type === "update"
        ? "bg-lamaSky"
        : "bg-lamaPurple";

  const [open, setOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const label = tableLabels[table] || table;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setOpen(false);
      setIsClosing(false);
    }, 200);
  };

  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open]);

  // Close on backdrop click (only when clicking directly on the backdrop, not on portal content)
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  // Wrap setOpen so forms can close with animation
  const setOpenAnimated: Dispatch<SetStateAction<boolean>> = (value) => {
    if (typeof value === "function") {
      const result = value(open);
      if (!result) handleClose();
      else setOpen(true);
    } else {
      if (!value) handleClose();
      else setOpen(true);
    }
  };

  const Form = () => {
    const [state, formAction] = useFormState(
      deleteActionMap[table as keyof typeof deleteActionMap] as (
        state: { success: boolean; error: boolean; message?: string },
        data: FormData,
      ) => Promise<{ success: boolean; error: boolean; message?: string }>,
      {
        success: false,
        error: false,
        message: undefined as string | undefined,
      },
    );

    const router = useRouter();

    useEffect(() => {
      if (state.success) {
        toast(`${label} deleted successfully!`);
        handleClose();
        router.refresh();
      }
      if (state.error) {
        toast.error(state.message || `Failed to delete ${label.toLowerCase()}`);
      }
    }, [state]);

    return type === "delete" && id ? (
      <div className="p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-7 h-7 text-red-500" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-1">
          Delete {label}?
        </h3>
        <p className="text-sm text-gray-500 mb-6 max-w-sm mx-auto">
          This action cannot be undone. All related data will be permanently
          removed.
        </p>
        <form action={formAction} className="flex gap-3 justify-center">
          <input type="text" name="id" value={id} hidden readOnly />
          <button
            type="button"
            onClick={handleClose}
            className="px-5 py-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-red-600 text-sm font-bold text-white hover:bg-red-700 transition-colors shadow-sm"
          >
            Delete
          </button>
        </form>
      </div>
    ) : type === "create" || type === "update" ? (
      forms[table](setOpenAnimated, type, data, relatedData)
    ) : (
      "Form not found"
    );
  };

  const modalTitle =
    type === "delete"
      ? ""
      : type === "create"
        ? `New ${label}`
        : `Edit ${label}`;

  return (
    <>
      <button
        className={`${size} flex items-center justify-center rounded-full ${bgColor} hover:opacity-80 transition-opacity`}
        onClick={() => setOpen(true)}
        title={
          type === "create"
            ? `Create ${label}`
            : type === "update"
              ? `Edit ${label}`
              : `Delete ${label}`
        }
      >
        <Image src={`/${type}.png`} alt="" width={16} height={16} />
      </button>

      {open && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
            isClosing ? "modal-backdrop-exit" : "modal-backdrop-enter"
          }`}
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            backdropFilter: "blur(4px)",
          }}
          onClick={handleBackdropClick}
        >
          <div
            ref={panelRef}
            className={`bg-white rounded-2xl shadow-2xl w-full max-h-[90vh] flex flex-col overflow-hidden ${
              type === "delete"
                ? "max-w-md"
                : "md:max-w-[70%] lg:max-w-[60%] xl:max-w-[50%] 2xl:max-w-[40%]"
            } ${isClosing ? "modal-panel-exit" : "modal-panel-enter"}`}
          >
            {/* Header - only for create/update */}
            {type !== "delete" && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/80 shrink-0">
                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    {modalTitle}
                  </h2>
                  {type === "update" &&
                    data &&
                    (data.startTime ||
                      data.startDate ||
                      data.dueDate ||
                      data.date ||
                      data.birthday) && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(
                          data.startTime ||
                            data.startDate ||
                            data.dueDate ||
                            data.date ||
                            data.birthday,
                        ).toLocaleDateString("en-US", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    )}
                </div>
                <button
                  onClick={handleClose}
                  className="rounded-full p-1.5 hover:bg-gray-200 transition-colors text-gray-400 hover:text-gray-600"
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Body */}
            <div
              className={`flex-1 overflow-y-auto ${type === "delete" ? "" : "p-6"}`}
            >
              <Form />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FormModal;
