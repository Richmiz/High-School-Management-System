"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { FormDateTimePicker } from "../FormDateTimePicker";
import React, {
  Dispatch,
  SetStateAction,
  useCallback,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { studentSchema } from "@/lib/formValidationSchema";
import { createStudent, updateStudent } from "@/lib/actions";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { CldUploadWidget } from "next-cloudinary";
import { Search, User, X } from "lucide-react";
import SearchableSelect from "../SearchableSelect";

type ParentResult = {
  id: string;
  name: string;
  surname: string;
  phone: string;
};

const StudentForm = ({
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
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<studentSchema>({
    resolver: zodResolver(studentSchema),
  });

  const onSubmit = handleSubmit(async (data) => {
    const formData = {
      ...data,
      parentId: selectedParent?.id || data.parentId,
      gradeId: parseInt(selectedGrade || String(data.gradeId)),
      classId: parseInt(selectedClass || String(data.classId)),
      img: img.current?.secure_url || data?.img,
    };

    try {
      const result = await (type === "create" ? createStudent : updateStudent)(
        { success: false, error: false, message: "" },
        formData,
      );

      if (result.success) {
        toast(
          `Student has been ${type === "create" ? "created" : "updated"} successfully!`,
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
  const router = useRouter();
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { grades = [], classes = [] } = relatedData || {};

  // Grade/Class selection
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

  const classOptions = classes.map(
    (c: {
      id: number;
      name: string;
      capacity: number;
      _count: { students: number };
    }) => ({
      value: c.id.toString(),
      label: c.name,
      sublabel: `${c._count.students}/${c.capacity} students`,
    }),
  );

  // Parent search state
  const [parentQuery, setParentQuery] = useState("");
  const [parentResults, setParentResults] = useState<ParentResult[]>([]);
  const [selectedParent, setSelectedParent] = useState<ParentResult | null>(
    data?.parentId
      ? {
          id: data.parentId,
          name: data?.parent?.name || "",
          surname: data?.parent?.surname || "",
          phone: data?.parent?.phone || "",
        }
      : null,
  );
  const [parentSearching, setParentSearching] = useState(false);
  const [showParentDropdown, setShowParentDropdown] = useState(false);

  const searchParents = useCallback(async (query: string) => {
    if (query.length < 2) {
      setParentResults([]);
      setShowParentDropdown(false);
      return;
    }
    setParentSearching(true);
    try {
      const res = await fetch(
        `/api/parents/search?q=${encodeURIComponent(query)}`,
      );
      const data = await res.json();
      setParentResults(data);
      setShowParentDropdown(data.length > 0);
    } catch {
      // silent
    } finally {
      setParentSearching(false);
    }
  }, []);

  const handleParentQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setParentQuery(val);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => searchParents(val), 300);
  };

  const selectParent = (parent: ParentResult) => {
    setSelectedParent(parent);
    setValue("parentId", parent.id);
    setShowParentDropdown(false);
    setParentQuery("");
  };

  const clearParent = () => {
    setSelectedParent(null);
    setValue("parentId", "");
    setParentQuery("");
    setParentResults([]);
  };

  return (
    <form className="flex flex-col gap-8" onSubmit={onSubmit}>
      <h1 className="text-xl font-semibold">
        {type === "create"
          ? "Create a new student"
          : "Update student information"}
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

        {/* Parent Search */}
        <div className="flex flex-col gap-2 w-full md:w-1/4 relative">
          <label className="text-xs text-gray-500">Parent</label>
          <input
            type="hidden"
            {...register("parentId")}
            value={selectedParent?.id || data?.parentId || ""}
          />

          {selectedParent ? (
            <div className="flex items-center justify-between ring-[1.5px] ring-blue-300 bg-blue-50 p-2 rounded-md text-sm">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-blue-500" />
                <div>
                  <p className="font-semibold text-gray-800 text-xs">
                    {selectedParent.name} {selectedParent.surname}
                  </p>
                  {selectedParent.phone && (
                    <p className="text-[10px] text-gray-400">
                      {selectedParent.phone}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={clearParent}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                value={parentQuery}
                onChange={handleParentQueryChange}
                placeholder="Search parent by name or phone..."
                className="ring-[1.5px] ring-gray-300 p-2 pl-8 rounded-md text-sm w-full focus:ring-blue-400 focus:outline-none"
              />
              {parentSearching && (
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                  ...
                </span>
              )}
            </div>
          )}

          {/* Dropdown results */}
          {showParentDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 z-20 max-h-40 overflow-y-auto">
              {parentResults.map((parent) => (
                <button
                  key={parent.id}
                  type="button"
                  onClick={() => selectParent(parent)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-blue-50 transition-colors text-sm"
                >
                  <User className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-gray-800 truncate">
                      {parent.name} {parent.surname}
                    </p>
                    <p className="text-[10px] text-gray-400">{parent.phone}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {errors.parentId?.message && (
            <p className="text-xs text-red-400">
              {errors.parentId.message.toString()}
            </p>
          )}
        </div>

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
                        alt="Uploaded student photo"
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

export default StudentForm;
