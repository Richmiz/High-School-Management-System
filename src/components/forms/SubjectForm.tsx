"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import React, { Dispatch, SetStateAction, useState } from "react";
import { subjectSchema } from "@/lib/formValidationSchema";
import { createSubject, updateSubject } from "@/lib/actions";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import SearchableSelect from "../SearchableSelect";

const SubjectForm = ({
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
    formState: { errors, isSubmitting },
  } = useForm<subjectSchema>({
    resolver: zodResolver(subjectSchema),
  });

  const router = useRouter();
  const teachers = relatedData?.teachers || [];

  const [selectedTeachers, setSelectedTeachers] = useState<string[]>(
    data?.teachers || [],
  );

  const teacherOptions = teachers.map(
    (t: { id: string; name: string; surname: string }) => ({
      value: t.id,
      label: `${t.name} ${t.surname}`,
    }),
  );

  const onSubmit = handleSubmit(async (formData) => {
    const payload = {
      ...formData,
      teacher: selectedTeachers,
    };

    try {
      const action = type === "create" ? createSubject : updateSubject;
      const result = await action(
        { success: false, error: false, message: "" },
        payload,
      );

      if (result.success) {
        toast(
          `Subject ${type === "create" ? "created" : "updated"} successfully!`,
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
        {type === "create" ? "Create a new subject" : "Update subject"}
      </h1>
      <div className="flex justify-between flex-wrap gap-4">
        {type === "update" && (
          <input type="hidden" {...register("id")} value={data?.id} readOnly />
        )}
        <InputField
          lable="Subject Name"
          name="name"
          defaultValue={data?.name}
          register={register}
          error={errors.name}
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

        {/* Searchable Teachers Multi-Select */}
        <SearchableSelect
          title="Select Teachers"
          label="Teachers"
          options={teacherOptions}
          value={selectedTeachers}
          onChange={(val) => setSelectedTeachers(val as string[])}
          multiple
          placeholder="Choose teachers..."
          error={errors.teacher?.message?.toString()}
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

export default SubjectForm;
