"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { FormDateTimePicker } from "../FormDateTimePicker";
import React, { Dispatch, SetStateAction, useState } from "react";
import { eventSchema } from "@/lib/formValidationSchema";
import { createEvent, updateEvent } from "@/lib/actions";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import SearchableSelect from "../SearchableSelect";

const EventForm = ({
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
  } = useForm<eventSchema>({
    resolver: zodResolver(eventSchema),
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
      const action = type === "create" ? createEvent : updateEvent;
      const result = await action(
        { success: false, error: false, message: "" },
        payload,
      );

      if (result.success) {
        toast(
          `Event ${type === "create" ? "created" : "updated"} successfully!`,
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
        {type === "create" ? "Create a new event" : "Update event"}
      </h1>

      {type === "update" && (
        <input type="hidden" {...register("id")} value={data?.id} readOnly />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField
          lable="Title"
          name="title"
          defaultValue={data?.title}
          register={register}
          error={errors.title}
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
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs text-gray-500">Description</label>
        <textarea
          className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full min-h-[80px] resize-none"
          {...register("description")}
          defaultValue={data?.description}
          placeholder="Event description"
        />
        {errors.description?.message && (
          <p className="text-xs text-red-400">
            {errors.description.message.toString()}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
      </div>

      <button
        disabled={isSubmitting}
        className="bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition-colors font-medium disabled:opacity-60"
      >
        {isSubmitting
          ? "Saving..."
          : type === "create"
            ? "Create Event"
            : "Update Event"}
      </button>
    </form>
  );
};

export default EventForm;
