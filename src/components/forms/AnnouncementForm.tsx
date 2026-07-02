"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { FormDateTimePicker } from "../FormDateTimePicker";
import React, { Dispatch, SetStateAction, useState } from "react";
import { announcementSchema } from "@/lib/formValidationSchema";
import { createAnnouncement, updateAnnouncement } from "@/lib/actions";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import SearchableSelect from "../SearchableSelect";

const AnnouncementForm = ({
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
  } = useForm<announcementSchema>({
    resolver: zodResolver(announcementSchema),
  });

  const router = useRouter();
  const classes = relatedData?.classes || [];

  const [selectedClass, setSelectedClass] = useState<string>(
    data?.classId?.toString() || "",
  );

  const classOptions = classes.map((c: { id: number; name: string }) => ({
    value: c.id.toString(),
    label: c.name,
  }));

  const onSubmit = handleSubmit(async (formData) => {
    const payload = {
      ...formData,
      classId: selectedClass ? parseInt(selectedClass) : undefined,
    };

    try {
      const action =
        type === "create" ? createAnnouncement : updateAnnouncement;
      const result = await action(
        { success: false, error: false, message: "" },
        payload,
      );

      if (result.success) {
        toast(
          `Announcement ${type === "create" ? "created" : "updated"} successfully!`,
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
        {type === "create"
          ? "Create a new announcement"
          : "Update announcement"}
      </h1>
      <div className="flex justify-between flex-wrap gap-4">
        {type === "update" && (
          <input type="hidden" {...register("id")} value={data?.id} readOnly />
        )}
        <InputField
          lable="Title"
          name="title"
          defaultValue={data?.title}
          register={register}
          error={errors.title}
        />
        <div className="flex flex-col gap-2 w-full">
          <label className="text-xs text-gray-500">Description</label>
          <textarea
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full min-h-[80px]"
            {...register("description")}
            defaultValue={data?.description}
          />
          {errors.description?.message && (
            <p className="text-xs text-red-400">
              {errors.description.message.toString()}
            </p>
          )}
        </div>
        <FormDateTimePicker
          label="Date"
          name="date"
          control={control}
          defaultValue={data?.date}
          error={errors}
          type="datetime"
        />
        <SearchableSelect
          title="Select Class"
          label="Class (optional)"
          options={classOptions}
          value={selectedClass}
          onChange={(val) => {
            setSelectedClass(val as string);
            setValue("classId", parseInt(val as string));
          }}
          placeholder="All classes (school-wide)"
          error={errors.classId?.message?.toString()}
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

export default AnnouncementForm;
