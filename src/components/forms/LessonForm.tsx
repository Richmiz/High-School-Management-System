"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { FormDateTimePicker } from "../FormDateTimePicker";
import React, { Dispatch, SetStateAction, useState } from "react";
import { lessonSchema } from "@/lib/formValidationSchema";
import { createLesson, updateLesson } from "@/lib/actions";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import SearchableSelect from "../SearchableSelect";

const dayOptions = [
  { value: "MONDAY", label: "Monday" },
  { value: "TUESDAY", label: "Tuesday" },
  { value: "WEDNESDAY", label: "Wednesday" },
  { value: "THURSDAY", label: "Thursday" },
  { value: "FRIDAY", label: "Friday" },
];

const LessonForm = ({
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
  } = useForm<lessonSchema>({
    resolver: zodResolver(lessonSchema),
  });

  const router = useRouter();

  const subjects = relatedData?.subjects || [];
  const classes = relatedData?.classes || [];
  const teachers = relatedData?.teachers || [];

  const [selectedDay, setSelectedDay] = useState<string>(data?.day || "MONDAY");
  const [selectedSubject, setSelectedSubject] = useState<string>(
    data?.subjectId?.toString() || "",
  );
  const [selectedClass, setSelectedClass] = useState<string>(
    data?.classId?.toString() || "",
  );
  const [selectedTeacher, setSelectedTeacher] = useState<string>(
    data?.teacherId || "",
  );

  const subjectOptions = subjects.map((s: { id: number; name: string }) => ({
    value: s.id.toString(),
    label: s.name,
  }));

  const classOptions = classes.map((c: { id: number; name: string }) => ({
    value: c.id.toString(),
    label: c.name,
  }));

  const teacherOptions = teachers.map(
    (t: { id: string; name: string; surname: string }) => ({
      value: t.id,
      label: `${t.name} ${t.surname}`,
    }),
  );

  const onSubmit = handleSubmit(async (formData) => {
    const payload = {
      ...formData,
      day: selectedDay as
        | "MONDAY"
        | "TUESDAY"
        | "WEDNESDAY"
        | "THURSDAY"
        | "FRIDAY",
      subjectId: parseInt(selectedSubject),
      classId: parseInt(selectedClass),
      teacherId: selectedTeacher,
    };

    try {
      const action = type === "create" ? createLesson : updateLesson;
      const result = await action(
        { success: false, error: false, message: "" },
        payload,
      );

      if (result.success) {
        toast(
          `Lesson ${type === "create" ? "created" : "updated"} successfully!`,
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
        {type === "create" ? "Create a new lesson" : "Update lesson"}
      </h1>
      <div className="flex justify-between flex-wrap gap-4">
        {type === "update" && (
          <input type="hidden" {...register("id")} value={data?.id} readOnly />
        )}
        <InputField
          lable="Lesson Name"
          name="name"
          defaultValue={data?.name}
          register={register}
          error={errors.name}
        />

        {/* Searchable Day Select */}
        <SearchableSelect
          title="Select Day"
          label="Day"
          options={dayOptions}
          value={selectedDay}
          onChange={(val) => {
            setSelectedDay(val as string);
            setValue(
              "day",
              val as "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY",
            );
          }}
          placeholder="Choose day..."
          error={errors.day?.message?.toString()}
        />

        <FormDateTimePicker
          label="Start Time"
          name="startTime"
          control={control}
          defaultValue={data?.startTime}
          error={errors}
          type="datetime"
        />
        <FormDateTimePicker
          label="End Time"
          name="endTime"
          control={control}
          defaultValue={data?.endTime}
          error={errors}
          type="datetime"
        />

        {/* Searchable Subject Select */}
        <SearchableSelect
          title="Select Subject"
          label="Subject"
          options={subjectOptions}
          value={selectedSubject}
          onChange={(val) => {
            setSelectedSubject(val as string);
            setValue("subjectId", parseInt(val as string));
          }}
          placeholder="Choose subject..."
          error={errors.subjectId?.message?.toString()}
        />

        {/* Searchable Class Select */}
        <SearchableSelect
          title="Select Class"
          label="Class"
          options={classOptions}
          value={selectedClass}
          onChange={(val) => {
            setSelectedClass(val as string);
            setValue("classId", parseInt(val as string));
          }}
          placeholder="Choose class..."
          error={errors.classId?.message?.toString()}
        />

        {/* Searchable Teacher Select */}
        <SearchableSelect
          title="Select Teacher"
          label="Teacher"
          options={teacherOptions}
          value={selectedTeacher}
          onChange={(val) => {
            setSelectedTeacher(val as string);
            setValue("teacherId", val as string);
          }}
          placeholder="Choose teacher..."
          error={errors.teacherId?.message?.toString()}
        />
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

export default LessonForm;
