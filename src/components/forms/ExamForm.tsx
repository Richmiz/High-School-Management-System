"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import InputField from "../InputField";
import { FormDateTimePicker } from "../FormDateTimePicker";
import React, {
  Dispatch,
  SetStateAction,
  useEffect,
  useMemo,
  useState,
} from "react";
import { examSchema } from "@/lib/formValidationSchema";
import { createExam, updateExam } from "@/lib/actions";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import SearchableSelect from "../SearchableSelect";

const ExamForm = ({
  setOpen,
  type,
  data,
  relatedData,
}: {
  setOpen: Dispatch<SetStateAction<boolean>>;
  type: "create" | "update";
  data?: any;
  relatedData?: any;
}) => {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<examSchema>({
    resolver: zodResolver(examSchema),
  });

  const router = useRouter();
  const lessons = relatedData?.lessons || [];
  const subjects = relatedData?.subjects || [];
  const classes = relatedData?.classes || [];

  // Find the subject of the current lesson for editing
  const initialValues = useMemo(() => {
    if (data?.lessonId) {
      const lesson = lessons.find((l: any) => l.id === data.lessonId);
      return {
        classId: lesson?.classId?.toString() || "",
        subjectId: lesson?.subjectId?.toString() || "",
      };
    }
    return { classId: "", subjectId: "" };
  }, [data?.lessonId, lessons]);

  const [selectedClass, setSelectedClass] = useState<string>(
    initialValues.classId,
  );
  const [selectedSubject, setSelectedSubject] = useState<string>(
    initialValues.subjectId,
  );
  const [selectedLesson, setSelectedLesson] = useState<string>(
    data?.lessonId?.toString() || "",
  );

  // Options for Class dropdown
  const classOptions = classes.map((c: { id: number; name: string }) => ({
    value: c.id.toString(),
    label: c.name,
  }));

  // Filter subjects based on selected class (only subjects that have lessons in this class)
  const filteredSubjects = useMemo(() => {
    if (!selectedClass) return [];

    // Find all lessons for the selected class
    const classLessons = lessons.filter(
      (l: any) => l.classId === parseInt(selectedClass),
    );

    // Get unique subject IDs from these lessons
    const subjectIds = new Set(classLessons.map((l: any) => l.subjectId));

    // Return subjects that match these IDs
    return subjects.filter((s: any) => subjectIds.has(s.id));
  }, [selectedClass, lessons, subjects]);

  const subjectOptions = filteredSubjects.map(
    (s: { id: number; name: string }) => ({
      value: s.id.toString(),
      label: s.name,
    }),
  );

  // Filter lessons based on selected subject AND class
  const filteredLessons = useMemo(() => {
    if (!selectedClass || !selectedSubject) return [];
    return lessons.filter(
      (l: any) =>
        l.classId === parseInt(selectedClass) &&
        l.subjectId === parseInt(selectedSubject),
    );
  }, [selectedClass, selectedSubject, lessons]);

  const lessonOptions = filteredLessons.map(
    (l: { id: number; name: string }) => ({
      value: l.id.toString(),
      label: l.name,
    }),
  );

  // Watch start and end times to auto-calculate duration
  const watchedStartTime = useWatch({ control, name: "startTime" });
  const watchedEndTime = useWatch({ control, name: "endTime" });

  useEffect(() => {
    if (watchedStartTime && watchedEndTime) {
      const start = new Date(watchedStartTime);
      const end = new Date(watchedEndTime);
      if (end > start) {
        const diffMs = end.getTime() - start.getTime();
        const diffMinutes = Math.round(diffMs / 60000);
        setValue("duration", diffMinutes);
      }
    }
  }, [watchedStartTime, watchedEndTime, setValue]);

  const onSubmit = handleSubmit(async (formData) => {
    try {
      const action = type === "create" ? createExam : updateExam;
      const result = await action(
        { success: false, error: false, message: "" },
        formData,
      );

      if (result.success) {
        toast(
          `Exam ${type === "create" ? "created" : "updated"} successfully!`,
        );
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.message || "Something went wrong!");
      }
    } catch (error) {
      toast.error("Something went wrong!");
    }
  });

  return (
    <form className="flex flex-col gap-8" onSubmit={onSubmit}>
      <h1 className="text-xl font-semibold">
        {type === "create" ? "Create a new exam" : "Update exam"}
      </h1>

      <div className="flex justify-between flex-wrap gap-4">
        {type === "update" && (
          <input type="hidden" {...register("id")} value={data?.id} readOnly />
        )}
        <InputField
          lable="Exam Title"
          name="title"
          defaultValue={data?.title}
          register={register}
          error={errors.title}
        />

        <SearchableSelect
          title="Select Class"
          label="Class"
          options={classOptions}
          value={selectedClass}
          onChange={(val) => {
            setSelectedClass(val as string);
            setSelectedSubject(""); // Reset subject
            setSelectedLesson(""); // Reset lesson
            setValue("lessonId", 0);
          }}
          placeholder="Select a class..."
        />

        <SearchableSelect
          title="Select Subject"
          label="Subject"
          options={subjectOptions}
          value={selectedSubject}
          onChange={(val) => {
            setSelectedSubject(val as string);
            setSelectedLesson(""); // Reset lesson
            setValue("lessonId", 0);
          }}
          placeholder={
            selectedClass ? "Select a subject..." : "Select class first..."
          }
        />

        <SearchableSelect
          title="Select Lesson"
          label="Lesson"
          options={lessonOptions}
          value={selectedLesson}
          onChange={(val) => {
            setSelectedLesson(val as string);
            setValue("lessonId", parseInt(val as string));
          }}
          placeholder={
            selectedSubject ? "Select a lesson..." : "Select subject first..."
          }
          error={errors.lessonId?.message?.toString()}
        />

        <div className="flex flex-col gap-2 w-full md:w-1/4">
          <label className="text-xs text-gray-500">Start Time</label>
          <input
            type="datetime-local"
            {...register("startTime")}
            defaultValue={data?.startTime}
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
          />
          {errors.startTime?.message && (
            <p className="text-xs text-red-400">
              {errors.startTime.message.toString()}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2 w-full md:w-1/4">
          <label className="text-xs text-gray-500">End Time</label>
          <input
            type="datetime-local"
            {...register("endTime")}
            defaultValue={data?.endTime}
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
          />
          {errors.endTime?.message && (
            <p className="text-xs text-red-400">
              {errors.endTime.message.toString()}
            </p>
          )}
        </div>

        {/* Read-only duration field */}
        <div className="flex flex-col gap-2 w-full md:w-1/4 opacity-70">
          <label className="text-xs text-gray-500">Duration (minutes)</label>
          <input
            type="number"
            {...register("duration")}
            defaultValue={data?.duration}
            readOnly
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full bg-gray-100 cursor-not-allowed"
          />
          <span className="text-[10px] text-gray-400">Auto-calculated</span>
        </div>
      </div>
      <button
        disabled={isSubmitting}
        className="bg-blue-400 text-white p-2 rounded-md disabled:opacity-60"
      >
        {isSubmitting ? "Saving..." : type === "create" ? "Create" : "Update"}
      </button>
    </form>
  );
};

export default ExamForm;
