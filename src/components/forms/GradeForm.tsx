"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import React, { Dispatch, SetStateAction } from "react";
import { gradeSchema } from "@/lib/formValidationSchema";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { createGrade, updateGrade } from "@/lib/actions";

const GradeForm = ({
  setOpen,
  type,
  data,
}: {
  setOpen: Dispatch<SetStateAction<boolean>>;
  type: "create" | "update";
  data?: any;
  relatedData?: any;
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<gradeSchema>({
    resolver: zodResolver(gradeSchema),
  });

  const router = useRouter();

  const onSubmit = handleSubmit(async (formData) => {
    try {
      const action = type === "create" ? createGrade : updateGrade;
      const result = await action(
        { success: false, error: false, message: "" },
        formData,
      );

      if (result.success) {
        toast(
          `Grade ${type === "create" ? "created" : "updated"} successfully!`,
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
        {type === "create" ? "Create a new grade" : "Update grade"}
      </h1>

      {type === "update" && data && (
        <input type="hidden" {...register("id")} value={data?.id} readOnly />
      )}

      <div className="grid grid-cols-1 gap-4">
        <InputField
          lable="Grade Level"
          name="level"
          type="number"
          defaultValue={data?.level}
          register={register}
          error={errors.level}
        />
      </div>

      <button
        disabled={isSubmitting}
        className="bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition-colors font-medium disabled:opacity-60"
      >
        {isSubmitting
          ? "Saving..."
          : type === "create"
            ? "Create Grade"
            : "Update Grade"}
      </button>
    </form>
  );
};

export default GradeForm;
