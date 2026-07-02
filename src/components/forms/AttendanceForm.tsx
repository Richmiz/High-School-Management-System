"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import React, { Dispatch, SetStateAction, useMemo, useState } from "react";
import { attendanceSchema } from "@/lib/formValidationSchema";
import { createAttendance, updateAttendance } from "@/lib/actions";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import SearchableSelect from "../SearchableSelect";

const AttendanceForm = ({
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
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<attendanceSchema>({
    resolver: zodResolver(attendanceSchema),
  });

  const router = useRouter();

  const students = relatedData?.students || [];
  const lessons = relatedData?.lessons || [];
  const classes = relatedData?.classes || [];

  const initialClassId = useMemo(() => {
    if (data?.lessonId) {
      const lesson = lessons.find((l: any) => l.id === data.lessonId);
      return lesson?.classId?.toString() || "";
    }
    return "";
  }, [data?.lessonId, lessons]);

  const [selectedClass, setSelectedClass] = useState<string>(initialClassId);
  const [selectedStudent, setSelectedStudent] = useState<string>(
    data?.studentId || "",
  );
  const [selectedLesson, setSelectedLesson] = useState<string>(
    data?.lessonId?.toString() || "",
  );

  // Options for Class dropdown
  const classOptions = classes.map((c: { id: number; name: string }) => ({
    value: c.id.toString(),
    label: c.name,
  }));

  // Filter lessons based on selected class
  const filteredLessons = useMemo(() => {
    if (!selectedClass) return [];
    return lessons.filter((l: any) => l.classId === parseInt(selectedClass));
  }, [selectedClass, lessons]);

  const lessonOptions = filteredLessons.map(
    (l: { id: number; name: string }) => ({
      value: l.id.toString(),
      label: l.name,
    }),
  );

  // Filter students based on selected class
  const filteredStudents = useMemo(() => {
    if (!selectedClass) return [];
    return students.filter((s: any) => s.classId === parseInt(selectedClass));
  }, [selectedClass, students]);

  const studentOptions = filteredStudents.map(
    (s: { id: string; name: string; surname: string }) => ({
      value: s.id,
      label: `${s.name} ${s.surname}`,
    }),
  );

  const onSubmit = handleSubmit(async (formData) => {
    const payload = {
      ...formData,
      studentId: selectedStudent,
      lessonId: parseInt(selectedLesson),
    };

    try {
      const action = type === "create" ? createAttendance : updateAttendance;
      const result = await action(
        { success: false, error: false, message: "" },
        payload,
      );

      if (result.success) {
        toast(
          `Attendance ${type === "create" ? "created" : "updated"} successfully!`,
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
        {type === "create" ? "Record attendance" : "Update attendance"}
      </h1>
      <div className="flex justify-between flex-wrap gap-4">
        {type === "update" && (
          <input type="hidden" {...register("id")} value={data?.id} readOnly />
        )}
        <InputField
          lable="Date"
          name="date"
          defaultValue={data?.date}
          register={register}
          error={errors.date}
          type="datetime-local"
        />

        <SearchableSelect
          title="Select Class"
          label="Class"
          options={classOptions}
          value={selectedClass}
          onChange={(val) => {
            setSelectedClass(val as string);
            setSelectedLesson("");
            setSelectedStudent("");
            setValue("lessonId", 0);
            setValue("studentId", "");
          }}
          placeholder="Select a class..."
        />

        {/* Searchable Student Select */}
        <SearchableSelect
          title="Select Student"
          label="Student"
          options={studentOptions}
          value={selectedStudent}
          onChange={(val) => {
            setSelectedStudent(val as string);
            setValue("studentId", val as string);
          }}
          placeholder={
            selectedClass ? "Choose student..." : "Select class first..."
          }
          error={errors.studentId?.message?.toString()}
        />

        {/* Searchable Lesson Select */}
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
            selectedClass ? "Choose lesson..." : "Select class first..."
          }
          error={errors.lessonId?.message?.toString()}
        />

        <div className="flex flex-col gap-2 w-full md:w-1/4">
          <label className="text-xs text-gray-500">Present</label>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              {...register("present")}
              defaultChecked={data?.present}
              className="w-5 h-5"
            />
            <span className="text-sm text-gray-600">Student was present</span>
          </div>
          {errors.present?.message && (
            <p className="text-xs text-red-400">
              {errors.present.message.toString()}
            </p>
          )}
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

export default AttendanceForm;
