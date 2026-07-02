"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { FormDateTimePicker } from "../FormDateTimePicker";
import React, { Dispatch, SetStateAction, useMemo, useState } from "react";
import { assignmentSchema } from "@/lib/formValidationSchema";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { createAssignment, updateAssignment } from "@/lib/actions";
import SearchableSelect from "../SearchableSelect";
import { Plus, Trash2 } from "lucide-react";
import { CldUploadWidget } from "next-cloudinary";
import Image from "next/image";

type QuestionItem = {
  questionText: string;
  questionImage: string;
};

const AssignmentForm = ({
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
  } = useForm<assignmentSchema>({
    resolver: zodResolver(assignmentSchema),
  });

  const router = useRouter();
  const lessons = relatedData?.lessons || [];
  const subjects = relatedData?.subjects || [];
  const classes = relatedData?.classes || [];

  // Initial values for update mode
  const initialValues = useMemo(() => {
    if (data?.lessonId) {
      const lesson = lessons.find((l: any) => l.id === data.lessonId);
      return {
        classId: lesson?.classId?.toString() || "",
        subjectId: lesson?.subjectId?.toString() || "",
      };
    }
    return { classId: "", subjectId: "" };
  }, [data?.lessonId, lessons]);

  const [selectedClass, setSelectedClass] = useState<string>(
    initialValues.classId,
  );
  const [selectedSubject, setSelectedSubject] = useState<string>(
    initialValues.subjectId,
  );
  const [selectedLesson, setSelectedLesson] = useState<string>(
    data?.lessonId?.toString() || "",
  );

  const [description, setDescription] = useState<string>(
    data?.description || "",
  );

  const [questions, setQuestions] = useState<QuestionItem[]>(
    data?.questions?.map((q: any) => ({
      questionText: q.questionText || "",
      questionImage: q.questionImage || "",
    })) || [],
  );

  // Options for Class dropdown
  const classOptions = classes.map((c: { id: number; name: string }) => ({
    value: c.id.toString(),
    label: c.name,
  }));

  // Filter subjects based on selected class (only subjects that have lessons in this class)
  const filteredSubjects = useMemo(() => {
    if (!selectedClass) return [];

    // Find all lessons for the selected class
    const classLessons = lessons.filter(
      (l: any) => l.classId === parseInt(selectedClass),
    );

    // Get unique subject IDs from these lessons
    const subjectIds = new Set(classLessons.map((l: any) => l.subjectId));

    // Return subjects that match these IDs
    return subjects.filter((s: any) => subjectIds.has(s.id));
  }, [selectedClass, lessons, subjects]);

  const subjectOptions = filteredSubjects.map(
    (s: { id: number; name: string }) => ({
      value: s.id.toString(),
      label: s.name,
    }),
  );

  // Filter lessons based on selected class AND subject
  const filteredLessons = useMemo(() => {
    if (!selectedClass || !selectedSubject) return [];
    return lessons.filter(
      (l: any) =>
        l.classId === parseInt(selectedClass) &&
        l.subjectId === parseInt(selectedSubject),
    );
  }, [selectedClass, selectedSubject, lessons]);

  const lessonOptions = filteredLessons.map(
    (l: { id: number; name: string }) => ({
      value: l.id.toString(),
      label: l.name,
    }),
  );

  const addQuestion = () => {
    setQuestions([...questions, { questionText: "", questionImage: "" }]);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (
    index: number,
    field: keyof QuestionItem,
    value: string,
  ) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const onSubmit = handleSubmit(async (formData) => {
    const payload = {
      ...formData,
      lessonId: parseInt(selectedLesson),
      description,
      questions: questions.filter(
        (q) => q.questionText.trim() || q.questionImage,
      ),
    };

    try {
      const action = type === "create" ? createAssignment : updateAssignment;
      const result = await action(
        { success: false, error: false, message: "" },
        payload,
      );

      if (result.success) {
        toast(
          `Assignment ${type === "create" ? "created" : "updated"} successfully!`,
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
        {type === "create" ? "Create a new assignment" : "Update assignment"}
      </h1>

      {type === "update" && data && (
        <input type="hidden" {...register("id")} value={data?.id} readOnly />
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InputField
          lable="Title"
          name="title"
          defaultValue={data?.title}
          register={register}
          error={errors.title}
        />

        <SearchableSelect
          title="Select Class"
          label="Class"
          options={classOptions}
          value={selectedClass}
          onChange={(val) => {
            setSelectedClass(val as string);
            setSelectedSubject(""); // Reset subject
            setSelectedLesson(""); // Reset lesson
            setValue("lessonId", 0);
          }}
          placeholder="Select a class..."
          className="w-full"
        />

        <SearchableSelect
          title="Select Subject"
          label="Subject"
          options={subjectOptions}
          value={selectedSubject}
          onChange={(val) => {
            setSelectedSubject(val as string);
            setSelectedLesson(""); // Reset lesson
            setValue("lessonId", 0);
          }}
          placeholder={
            selectedClass ? "Select a subject..." : "Select class first..."
          }
          className="w-full"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SearchableSelect
          title="Select Lesson"
          label="Lesson"
          options={lessonOptions}
          value={selectedLesson}
          onChange={(val) => {
            setSelectedLesson(val as string);
            setValue("lessonId", parseInt(val as string));
          }}
          placeholder={
            selectedSubject ? "Select a lesson..." : "Select subject first..."
          }
          error={errors.lessonId?.message?.toString()}
          className="w-full"
        />
      </div>

      {/* Description */}
      <div className="flex flex-col gap-2">
        <label className="text-xs text-gray-500">Description</label>
        <textarea
          className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full min-h-[80px] resize-none"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Assignment description (optional)"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormDateTimePicker
          label="Start Date"
          name="startDate"
          control={control}
          defaultValue={data?.startDate}
          error={errors}
          type="date"
        />
        <FormDateTimePicker
          label="Due Date"
          name="dueDate"
          control={control}
          defaultValue={data?.dueDate}
          error={errors}
          type="date"
        />
      </div>

      {/* Questions Builder */}
      <div className="border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-gray-700">
            Questions ({questions.length})
          </h3>
          <button
            type="button"
            onClick={addQuestion}
            className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <Plus className="w-4 h-4" />
            Add Question
          </button>
        </div>

        {questions.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-4">
            No questions yet. Click &quot;Add Question&quot; to start.
          </p>
        ) : (
          <div className="space-y-3">
            {questions.map((q, idx) => (
              <div
                key={idx}
                className="flex gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100"
              >
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center mt-1">
                  {idx + 1}
                </span>
                <div className="flex-1 space-y-2">
                  {/* Text Question */}
                  <textarea
                    value={q.questionText}
                    onChange={(e) =>
                      updateQuestion(idx, "questionText", e.target.value)
                    }
                    placeholder="Type your question here..."
                    className="w-full p-2 rounded-md border border-gray-200 text-sm min-h-[60px] resize-none"
                  />

                  {/* Image Upload */}
                  <div className="flex items-center gap-3">
                    <CldUploadWidget
                      uploadPreset="school"
                      onSuccess={(result: any) => {
                        if (result.info?.secure_url) {
                          updateQuestion(
                            idx,
                            "questionImage",
                            result.info.secure_url,
                          );
                        }
                      }}
                    >
                      {({ open }) => (
                        <button
                          type="button"
                          onClick={() => open()}
                          className="text-xs px-3 py-1.5 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-100 transition-colors flex items-center gap-1"
                        >
                          📷 {q.questionImage ? "Change Image" : "Upload Image"}
                        </button>
                      )}
                    </CldUploadWidget>

                    {q.questionImage && (
                      <div className="flex items-center gap-2">
                        <Image
                          src={q.questionImage}
                          alt={`Q${idx + 1}`}
                          width={48}
                          height={48}
                          className="rounded border border-gray-200 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateQuestion(idx, "questionImage", "")
                          }
                          className="text-xs text-red-400 hover:text-red-600"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeQuestion(idx)}
                  className="text-red-400 hover:text-red-600 self-start mt-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        disabled={isSubmitting}
        className="bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition-colors font-medium disabled:opacity-60"
      >
        {isSubmitting
          ? "Saving..."
          : type === "create"
            ? "Create Assignment"
            : "Update Assignment"}
      </button>
    </form>
  );
};

export default AssignmentForm;
