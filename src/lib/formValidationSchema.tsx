import { start } from "repl";
import { z } from "zod";

export const subjectSchema = z.object({
  id: z.coerce.number().optional(),
  name: z.string().min(3, { message: "Subject name required!" }),
  teacher: z.array(z.string()), // Array of teacher IDs
});

export const classSchema = z.object({
  id: z.coerce.number().optional(),
  name: z.string().min(1, { message: "Class name required!" }),
  capacity: z.coerce.number().min(1, { message: "Class capacity required!" }),
  gradeId: z.coerce.number().min(1, { message: "Grade name is required!" }),
  supervisorId: z.coerce.string().optional(),
});

export const teacherSchema = z.object({
  id: z.string().optional(),
  username: z
    .string()
    .min(3, { message: "Username must be at least 3 characters long!" })
    .max(20, { message: "Username must not exceed 20 characters!" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long!" })
    .optional()
    .or(z.literal("")),
  name: z.string().min(3, { message: "Name must at least 3 characters long!" }),
  surName: z
    .string()
    .min(3, { message: "Surname must at least 3 characters long!" }),
  email: z
    .string()
    .email({ message: "Invalid email address!" })
    .optional()
    .or(z.literal("")),
  phone: z.string(),
  address: z.string().optional(),
  img: z.string().optional(),
  birthday: z.coerce.date({ message: "Birthdate is required!" }),
  bloodType: z
    .string()
    .min(1, { message: "Bloodtype is required!" })
    .max(3, { message: "Bloodtype must not exceed 3 characters!" }),
  sex: z.enum(["MALE", "FEMALE"], { message: "Sex is required!" }),
  subjects: z.array(z.string()).optional(), // Array of subject IDs
  classes: z.array(z.string()).optional(), // Array of class IDs
});

export const studentSchema = z.object({
  id: z.string().optional(),
  username: z
    .string()
    .min(3, { message: "Username must be at least 3 characters long!" })
    .max(20, { message: "Username must not exceed 20 characters!" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long!" })
    .optional()
    .or(z.literal("")),
  name: z.string().min(3, { message: "Name must at least 3 characters long!" }),
  surName: z
    .string()
    .min(3, { message: "Surname must at least 3 characters long!" }),
  email: z
    .string()
    .email({ message: "Invalid email address!" })
    .optional()
    .or(z.literal("")),
  phone: z.string(),
  address: z.string().optional(),
  img: z.string().optional(),
  birthday: z.coerce.date({ message: "Birthdate is required!" }),
  bloodType: z
    .string()
    .min(1, { message: "Bloodtype is required!" })
    .max(3, { message: "Bloodtype must not exceed 3 characters!" }),
  sex: z.enum(["MALE", "FEMALE"], { message: "Sex is required!" }),
  gradeId: z.coerce.number().min(1, { message: "Grade name is required!" }),
  classId: z.coerce.number().min(1, { message: "Class name is required!" }),
  parentId: z.string().min(1, { message: "Parent Id is required!" }),
});

export const examSchema = z.object({
  id: z.coerce.number().optional(),
  title: z.string().min(3, { message: "Exam title required!" }),
  description: z.string().optional().or(z.literal("")),
  startTime: z.coerce.date({ message: "Start time is required!" }),
  endTime: z.coerce.date({ message: "End time is required!" }),
  duration: z.coerce.number().min(1).optional().or(z.literal("")),
  maxScore: z.coerce.number().min(1).optional().or(z.literal("")),
  location: z.string().optional().or(z.literal("")),
  lessonId: z.coerce.number({ message: "Lesson name is required!" }),
});

export const lessonSchema = z.object({
  id: z.coerce.number().optional(),
  name: z.string().min(1, { message: "Lesson name is required!" }),
  day: z.enum(["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"], {
    message: "Day is required!",
  }),
  startTime: z.coerce.date({ message: "Start time is required!" }),
  endTime: z.coerce.date({ message: "End time is required!" }),
  subjectId: z.coerce.number({ message: "Subject is required!" }),
  classId: z.coerce.number({ message: "Class is required!" }),
  teacherId: z.string().min(1, { message: "Teacher is required!" }),
});

export const assignmentSchema = z.object({
  id: z.coerce.number().optional(),
  title: z.string().min(3, { message: "Assignment title required!" }),
  startDate: z.coerce.date({ message: "Start date is required!" }),
  dueDate: z.coerce.date({ message: "Due date is required!" }),
  lessonId: z.coerce.number({ message: "Lesson is required!" }),
});

export const resultSchema = z.object({
  id: z.coerce.number().optional(),
  score: z.coerce.number().min(0, { message: "Score must be 0 or above!" }),
  studentId: z.string().min(1, { message: "Student is required!" }),
  examId: z.coerce.number().optional().nullable(),
  assignmentId: z.coerce.number().optional().nullable(),
});

export type subjectSchema = z.infer<typeof subjectSchema>;
export type classSchema = z.infer<typeof classSchema>;
export type teacherSchema = z.infer<typeof teacherSchema>;
export type studentSchema = z.infer<typeof studentSchema>;
export type examSchema = z.infer<typeof examSchema>;
export type lessonSchema = z.infer<typeof lessonSchema>;
export type assignmentSchema = z.infer<typeof assignmentSchema>;
export type resultSchema = z.infer<typeof resultSchema>;

export const attendanceSchema = z.object({
  id: z.coerce.number().optional(),
  date: z.coerce.date({ message: "Date is required!" }),
  studentId: z.string().min(1, { message: "Student is required!" }),
  lessonId: z.coerce.number({ message: "Lesson is required!" }),
  present: z.coerce.boolean(),
});

export const eventSchema = z.object({
  id: z.coerce.number().optional(),
  title: z.string().min(1, { message: "Event title is required!" }),
  description: z.string().min(1, { message: "Description is required!" }),
  startTime: z.coerce.date({ message: "Start time is required!" }),
  endTime: z.coerce.date({ message: "End time is required!" }),
  classId: z.coerce.number().optional().nullable(),
});

export const announcementSchema = z.object({
  id: z.coerce.number().optional(),
  title: z.string().min(1, { message: "Title is required!" }),
  description: z.string().min(1, { message: "Description is required!" }),
  date: z.coerce.date({ message: "Date is required!" }),
  classId: z.coerce.number().optional().nullable(),
});

export type attendanceSchema = z.infer<typeof attendanceSchema>;
export type eventSchema = z.infer<typeof eventSchema>;
export type announcementSchema = z.infer<typeof announcementSchema>;

export const parentSchema = z.object({
  id: z.string().optional(),
  username: z
    .string()
    .min(3, { message: "Username must be at least 3 characters long!" })
    .max(20, { message: "Username must not exceed 20 characters!" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long!" })
    .optional()
    .or(z.literal("")),
  name: z
    .string()
    .min(3, { message: "Name must be at least 3 characters long!" }),
  surname: z
    .string()
    .min(3, { message: "Surname must be at least 3 characters long!" }),
  email: z
    .string()
    .email({ message: "Invalid email address!" })
    .optional()
    .or(z.literal("")),
  phone: z.string().min(1, { message: "Phone is required!" }),
  address: z.string().min(1, { message: "Address is required!" }),
  students: z.array(z.string()).optional(), // Array of student IDs
});

export type parentSchema = z.infer<typeof parentSchema>;

export const feeSchema = z.object({
  id: z.coerce.number().optional(),
  title: z.string().min(1, { message: "Fee title is required!" }),
  amount: z.coerce
    .number()
    .min(0.01, { message: "Amount must be greater than 0!" }),
  dueDate: z.coerce.date({ message: "Due date is required!" }),
  category: z.enum(["SCHOOL", "CLASS", "PTA", "CUSTOM"], {
    message: "Category is required!",
  }),
  classId: z.coerce.number().optional().nullable(),
  gradeId: z.coerce.number().optional().nullable(),
});

export type feeSchema = z.infer<typeof feeSchema>;

export const gradeSchema = z.object({
  id: z.coerce.number().optional(),
  level: z.coerce.number().min(1, { message: "Grade level is required!" }),
});

export type gradeSchema = z.infer<typeof gradeSchema>;

export const exerciseSchema = z.object({
  id: z.coerce.number().optional(),
  title: z.string().min(3, { message: "Exercise title required!" }),
  startDate: z.coerce.date({ message: "Start date is required!" }),
  dueDate: z.coerce.date({ message: "Due date is required!" }),
  lessonId: z.coerce.number({ message: "Lesson is required!" }),
});

export type exerciseSchema = z.infer<typeof exerciseSchema>;
