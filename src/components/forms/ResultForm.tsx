"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import React, { Dispatch, SetStateAction, useState } from "react";
import { resultSchema } from "@/lib/formValidationSchema";
import { createResult, updateResult } from "@/lib/actions";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import SearchableSelect from "../SearchableSelect";

const ResultForm = ({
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
  } = useForm<resultSchema>({
    resolver: zodResolver(resultSchema),
  });

  const router = useRouter();

  const students = relatedData?.students || [];
  const exams = relatedData?.exams || [];
  const assignments = relatedData?.assignments || [];

  const [selectedStudent, setSelectedStudent] = useState<string>(
    data?.studentId || "",
  );
  const [selectedExam, setSelectedExam] = useState<string>(
    data?.examId?.toString() || "",
  );
  const [selectedAssignment, setSelectedAssignment] = useState<string>(
    data?.assignmentId?.toString() || "",
  );

  const studentOptions = students.map(
    (s: { id: string; name: string; surname: string }) => ({
      value: s.id,
      label: `${s.name} ${s.surname}`,
    }),
  );

  const examOptions = exams.map((e: { id: number; title: string }) => ({
    value: e.id.toString(),
    label: e.title,
  }));

  const assignmentOptions = assignments.map(
    (a: { id: number; title: string }) => ({
      value: a.id.toString(),
      label: a.title,
    }),
  );

  const onSubmit = handleSubmit(async (formData) => {
    const payload = {
      ...formData,
      studentId: selectedStudent,
      examId: selectedExam ? parseInt(selectedExam) : undefined,
      assignmentId: selectedAssignment
        ? parseInt(selectedAssignment)
        : undefined,
    };

    try {
      const action = type === "create" ? createResult : updateResult;
      const result = await action(
        { success: false, error: false, message: "" },
        payload,
      );

      if (result.success) {
        toast(
          `Result ${type === "create" ? "created" : "updated"} successfully!`,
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
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <h1 className="text-xl font-semibold">
        {type === "create" ? "Record a Result" : "Update Result"}
      </h1>

      {type === "update" && (
        <input type="hidden" {...register("id")} value={data?.id} readOnly />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          placeholder="Select a student..."
          error={errors.studentId?.message?.toString()}
          className="w-full"
        />
        <InputField
          lable="Score"
          name="score"
          defaultValue={data?.score}
          register={register}
          error={errors.score}
          type="number"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Searchable Exam Select */}
        <SearchableSelect
          title="Select Exam"
          label="Exam (optional)"
          options={examOptions}
          value={selectedExam}
          onChange={(val) => {
            setSelectedExam(val as string);
            setValue("examId", parseInt(val as string));
          }}
          placeholder="None"
          error={errors.examId?.message?.toString()}
          className="w-full"
        />

        {/* Searchable Assignment Select */}
        <SearchableSelect
          title="Select Assignment"
          label="Assignment (optional)"
          options={assignmentOptions}
          value={selectedAssignment}
          onChange={(val) => {
            setSelectedAssignment(val as string);
            setValue("assignmentId", parseInt(val as string));
          }}
          placeholder="None"
          error={errors.assignmentId?.message?.toString()}
          className="w-full"
        />
      </div>

      <p className="text-xs text-gray-400">
        Select either an exam or an assignment for this result.
      </p>

      <button
        disabled={isSubmitting}
        className="bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition-colors font-medium disabled:opacity-60"
      >
        {isSubmitting
          ? "Saving..."
          : type === "create"
            ? "Record Result"
            : "Update Result"}
      </button>
    </form>
  );
};

export default ResultForm;
