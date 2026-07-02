"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import React, { Dispatch, SetStateAction, useState } from "react";
import { classSchema } from "@/lib/formValidationSchema";
import { createClasst, updateClass } from "@/lib/actions";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import SearchableSelect from "../SearchableSelect";

const ClassForm = ({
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
  } = useForm<classSchema>({
    resolver: zodResolver(classSchema),
  });

  const router = useRouter();
  const { teachers = [], grades = [] } = relatedData || {};

  const [selectedSupervisor, setSelectedSupervisor] = useState<string>(
    data?.supervisorId || "",
  );
  const [selectedGrade, setSelectedGrade] = useState<string>(
    data?.gradeId?.toString() || "",
  );

  const teacherOptions = teachers.map(
    (t: { id: string; name: string; surname: string }) => ({
      value: t.id,
      label: `${t.name} ${t.surname}`,
    }),
  );

  const gradeOptions = grades.map((g: { id: number; level: number }) => ({
    value: g.id.toString(),
    label: `Grade ${g.level}`,
  }));

  const onSubmit = handleSubmit(async (formData) => {
    const payload = {
      ...formData,
      supervisorId: selectedSupervisor,
      gradeId: parseInt(selectedGrade),
    };

    try {
      const action = type === "create" ? createClasst : updateClass;
      const result = await action(
        { success: false, error: false, message: "" },
        payload,
      );

      if (result.success) {
        toast(
          `Class ${type === "create" ? "created" : "updated"} successfully!`,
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
        {type === "create" ? "Create a new class" : "Update class"}
      </h1>
      <div className="flex justify-between flex-wrap gap-4">
        {type === "update" && (
          <input type="hidden" {...register("id")} value={data?.id} readOnly />
        )}
        <InputField
          lable="Class Name"
          name="name"
          defaultValue={data?.name}
          register={register}
          error={errors.name}
        />
        <InputField
          lable="Capacity"
          name="capacity"
          defaultValue={data?.capacity}
          register={register}
          error={errors.capacity}
        />
        {data && (
          <InputField
            lable="Id"
            name="id"
            defaultValue={data?.id}
            register={register}
            error={errors?.id}
            hidden
          />
        )}

        {/* Searchable Supervisor Select */}
        <SearchableSelect
          title="Select Supervisor"
          label="Supervisor"
          options={teacherOptions}
          value={selectedSupervisor}
          onChange={(val) => {
            setSelectedSupervisor(val as string);
            setValue("supervisorId", val as string);
          }}
          placeholder="Choose supervisor..."
          error={errors.supervisorId?.message?.toString()}
        />

        {/* Searchable Grade Select */}
        <SearchableSelect
          title="Select Grade"
          label="Grade"
          options={gradeOptions}
          value={selectedGrade}
          onChange={(val) => {
            setSelectedGrade(val as string);
            setValue("gradeId", parseInt(val as string));
          }}
          placeholder="Choose grade..."
          error={errors.gradeId?.message?.toString()}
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

export default ClassForm;
