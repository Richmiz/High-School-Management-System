"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { FormDateTimePicker } from "../FormDateTimePicker";
import React, { Dispatch, SetStateAction, useRef, useState } from "react";
import Image from "next/image";
import { teacherSchema } from "@/lib/formValidationSchema";
import { createTeacher, updateTeacher } from "@/lib/actions";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { CldUploadWidget } from "next-cloudinary";
import SearchableSelect from "../SearchableSelect";

const TeacherForm = ({
  setOpen,
  type,
  data,
  relatedData,
}: {
  type: "create" | "update";
  setOpen: Dispatch<SetStateAction<boolean>>;
  data?: any;
  relatedData?: any;
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<teacherSchema>({
    resolver: zodResolver(teacherSchema),
  });

  const onSubmit = handleSubmit(async (data) => {
    const formData = {
      ...data,
      subjects: selectedSubjects,
      classes: selectedClasses,
      img: img.current?.secure_url || data?.img,
    };

    try {
      const result = await (type === "create" ? createTeacher : updateTeacher)(
        { success: false, error: false, message: "" },
        formData,
      );

      if (result.success) {
        toast(
          `Teacher has been ${type === "create" ? "created" : "updated"} successfully!`,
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

  const img = useRef<any>();

  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(
    data?.subjects?.map((s: any) => s.id.toString()) || [],
  );

  const [selectedClasses, setSelectedClasses] = useState<string[]>(
    data?.classes?.map((c: any) => c.id.toString()) || [],
  );

  const router = useRouter();

  const subjects = relatedData?.subjects || [];
  const classes = relatedData?.classes || [];

  const subjectOptions = subjects.map((s: { id: string; name: string }) => ({
    value: s.id.toString(),
    label: s.name,
  }));

  const classOptions = classes.map((c: { id: number; name: string }) => ({
    value: c.id.toString(),
    label: c.name,
  }));

  return (
    <form className="flex flex-col gap-8" onSubmit={onSubmit}>
      <h1 className="text-xl font-semibold">
        {type === "create"
          ? "Create a new teacher"
          : "Update teacher information"}
      </h1>
      <span className="text-xs text-gray-400 font-medium">
        Authentication Information
      </span>
      <div className="flex justify-between flex-wrap gap-4">
        <InputField
          lable="username"
          name="username"
          defaultValue={data?.username}
          register={register}
          error={errors.username}
        />
        <InputField
          lable="email"
          name="email"
          defaultValue={data?.email}
          register={register}
          error={errors.email}
        />
        <InputField
          lable="password"
          name="password"
          type="password"
          defaultValue={data?.password}
          register={register}
          error={errors.password}
        />
      </div>
      <span className="text-xs text-gray-400 font-medium">
        Personal Information
      </span>
      <div className="flex justify-between flex-wrap gap-4">
        <InputField
          lable="First Name"
          name="name"
          defaultValue={data?.name}
          register={register}
          error={errors.name}
        />
        <InputField
          lable="Last Name"
          name="surName"
          defaultValue={data?.surname}
          register={register}
          error={errors.surName}
        />
        <InputField
          lable="Phone"
          name="phone"
          defaultValue={data?.phone}
          register={register}
          error={errors.phone}
        />
        <InputField
          lable="Address"
          name="address"
          defaultValue={data?.address}
          register={register}
          error={errors.address}
        />
        <InputField
          lable="Blood Type"
          name="bloodType"
          defaultValue={data?.bloodType}
          register={register}
          error={errors.bloodType}
        />
        <FormDateTimePicker
          label="Birthday"
          name="birthday"
          control={control}
          defaultValue={data?.birthday}
          error={errors}
          type="date"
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
        <div className="flex flex-col gap-2 w-full md:w-1/4">
          <label className="text-xs text-gray-500">Sex</label>
          <select
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
            {...register("sex")}
            defaultValue={data?.sex}
          >
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
          {errors.sex?.message && (
            <p className="text-xs text-red-400">
              {errors.sex?.message.toString()}
            </p>
          )}
        </div>

        {/* Searchable Subjects Select */}
        <SearchableSelect
          title="Select Subjects"
          label="Subjects"
          options={subjectOptions}
          value={selectedSubjects}
          onChange={(val) => setSelectedSubjects(val as string[])}
          multiple
          placeholder="Choose subjects..."
          error={errors.subjects?.message?.toString()}
        />

        {/* Searchable Classes Select */}
        <SearchableSelect
          title="Assign to Classes"
          label="Classes"
          options={classOptions}
          value={selectedClasses}
          onChange={(val) => setSelectedClasses(val as string[])}
          multiple
          placeholder="Choose classes..."
        />

        <div className="flex flex-col gap-2 w-full md:w-1/4">
          <label className="text-xs text-gray-500">Photo</label>
          <CldUploadWidget
            uploadPreset="school"
            options={{
              cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
            }}
            onSuccess={(result, { widget }) => {
              img.current = result.info;
              widget.close();
            }}
          >
            {({ open }) => {
              return (
                <div className="flex flex-col items-center gap-2">
                  {img.current?.secure_url || data?.img ? (
                    <div className="relative">
                      <Image
                        src={img.current?.secure_url || data?.img}
                        alt="Uploaded teacher photo"
                        width={100}
                        height={100}
                        className="rounded-md object-cover border border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={() => open()}
                        className="absolute bottom-1 right-1 bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-blue-600 transition-colors"
                        title="Change photo"
                      >
                        ✎
                      </button>
                    </div>
                  ) : (
                    <div
                      className="border-2 border-dashed border-gray-300 rounded-md p-4 w-full min-h-[80px] flex flex-col items-center justify-center cursor-pointer hover:border-gray-400 transition-colors"
                      onClick={() => open()}
                    >
                      <Image
                        src="/upload.png"
                        alt="Upload icon"
                        width={28}
                        height={28}
                      />
                      <span className="text-xs text-gray-500 mt-1">
                        Upload a photo
                      </span>
                    </div>
                  )}
                </div>
              );
            }}
          </CldUploadWidget>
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

export default TeacherForm;
