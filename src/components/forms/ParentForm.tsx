"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import React, { Dispatch, SetStateAction, useState } from "react";
import { parentSchema } from "@/lib/formValidationSchema";
import { createParent, updateParent } from "@/lib/actions";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import SearchableSelect from "../SearchableSelect";

const ParentForm = ({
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
  } = useForm<parentSchema>({
    resolver: zodResolver(parentSchema),
  });

  const router = useRouter();
  const students = relatedData?.students || [];

  const [selectedStudents, setSelectedStudents] = useState<string[]>(
    data?.students || [],
  );

  const studentOptions = students.map(
    (s: { id: string; name: string; surname: string }) => ({
      value: s.id,
      label: `${s.name} ${s.surname}`,
    }),
  );

  const onSubmit = handleSubmit(async (formData) => {
    const payload = {
      ...formData,
      students: selectedStudents,
    };

    try {
      const action = type === "create" ? createParent : updateParent;
      const result = await action(
        { success: false, error: false, message: "" },
        payload,
      );

      if (result.success) {
        toast(
          `Parent ${type === "create" ? "created" : "updated"} successfully!`,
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
        {type === "create" ? "Create a new parent" : "Update parent"}
      </h1>
      <div className="flex justify-between flex-wrap gap-4">
        {type === "update" && (
          <InputField
            lable="Id"
            name="id"
            defaultValue={data?.id}
            register={register}
            error={errors.id}
            hidden
          />
        )}
        <InputField
          lable="Username"
          name="username"
          defaultValue={data?.username}
          register={register}
          error={errors.username}
        />
        <InputField
          lable="Password"
          name="password"
          type="password"
          defaultValue={data?.password}
          register={register}
          error={errors.password}
        />
        <InputField
          lable="Email"
          name="email"
          defaultValue={data?.email}
          register={register}
          error={errors.email}
        />
        <InputField
          lable="Phone"
          name="phone"
          defaultValue={data?.phone}
          register={register}
          error={errors.phone}
        />
        <InputField
          lable="First Name"
          name="name"
          defaultValue={data?.name}
          register={register}
          error={errors.name}
        />
        <InputField
          lable="Last Name"
          name="surname"
          defaultValue={data?.surname}
          register={register}
          error={errors.surname}
        />
        <InputField
          lable="Address"
          name="address"
          defaultValue={data?.address}
          register={register}
          error={errors.address}
        />

        {/* Searchable Students Multi-Select */}
        <SearchableSelect
          title="Select Students"
          label="Students"
          options={studentOptions}
          value={selectedStudents}
          onChange={(val) => setSelectedStudents(val as string[])}
          multiple
          placeholder="Choose students..."
          error={errors.students?.message?.toString()}
          className="w-full"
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

export default ParentForm;
