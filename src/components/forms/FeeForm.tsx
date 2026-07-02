"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { FormDateTimePicker } from "../FormDateTimePicker";
import { Dispatch, SetStateAction, useState } from "react";
import { feeSchema } from "@/lib/formValidationSchema";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { createFee, updateFee } from "@/lib/actions/finance";
import SearchableSelect from "../SearchableSelect";

const categoryOptions = [
  { value: "SCHOOL", label: "School Fee" },
  { value: "CLASS", label: "Class Fee" },
  { value: "PTA", label: "PTA Dues" },
  { value: "CUSTOM", label: "Custom / Other" },
];

const FeeForm = ({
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
  } = useForm<feeSchema>({
    resolver: zodResolver(feeSchema),
  });

  const router = useRouter();
  const classes = relatedData?.classes || [];
  const grades = relatedData?.grades || [];

  const [selectedCategory, setSelectedCategory] = useState<string>(
    data?.category || "",
  );
  const [selectedGrade, setSelectedGrade] = useState<string>(
    data?.gradeId?.toString() || "",
  );
  const [selectedClass, setSelectedClass] = useState<string>(
    data?.classId?.toString() || "",
  );

  const gradeOptions = grades.map((g: { id: number; level: number }) => ({
    value: g.id.toString(),
    label: `Grade ${g.level}`,
  }));

  const classOptions = classes.map((c: { id: number; name: string }) => ({
    value: c.id.toString(),
    label: c.name,
  }));

  const onSubmit = handleSubmit(async (formData) => {
    const payload = {
      ...formData,
      category: selectedCategory,
      gradeId: selectedGrade ? parseInt(selectedGrade) : undefined,
      classId: selectedClass ? parseInt(selectedClass) : undefined,
    };

    try {
      const action = type === "create" ? createFee : updateFee;
      const result = await action(
        { success: false, error: false, message: "" },
        payload,
      );

      if (result.success) {
        toast(`Fee ${type === "create" ? "created" : "updated"} successfully!`);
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
        {type === "create" ? "Create a new fee" : "Update fee"}
      </h1>
      <div className="flex justify-between flex-wrap gap-4">
        {type === "update" && (
          <input type="hidden" {...register("id")} value={data?.id} readOnly />
        )}
        <InputField
          lable="Fee Title"
          name="title"
          defaultValue={data?.title}
          register={register}
          error={errors.title}
        />
        <InputField
          lable="Amount (GH₵)"
          name="amount"
          type="number"
          defaultValue={data?.amount}
          register={register}
          error={errors.amount}
          inputProps={{ step: "0.01", min: "0" }}
        />
        <FormDateTimePicker
          label="Due Date"
          name="dueDate"
          control={control}
          defaultValue={data?.dueDate}
          error={errors}
          type="date"
        />

        {/* Searchable Category Select */}
        <SearchableSelect
          title="Select Category"
          label="Category"
          options={categoryOptions}
          value={selectedCategory}
          onChange={(val) => {
            setSelectedCategory(val as string);
            setValue("category", val as "SCHOOL" | "CLASS" | "PTA" | "CUSTOM");
          }}
          placeholder="Select category..."
          error={errors.category?.message?.toString()}
        />

        {/* Searchable Grade Select */}
        <SearchableSelect
          title="Select Grade"
          label="Grade (optional)"
          options={gradeOptions}
          value={selectedGrade}
          onChange={(val) => {
            setSelectedGrade(val as string);
            setValue("gradeId", parseInt(val as string));
          }}
          placeholder="All grades"
        />

        {/* Searchable Class Select */}
        <SearchableSelect
          title="Select Class"
          label="Class (optional)"
          options={classOptions}
          value={selectedClass}
          onChange={(val) => {
            setSelectedClass(val as string);
            setValue("classId", parseInt(val as string));
          }}
          placeholder="All classes"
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

export default FeeForm;
