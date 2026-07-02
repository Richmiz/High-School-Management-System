"use server";

import { revalidatePath } from "next/cache";
import {
  classSchema,
  studentSchema,
  subjectSchema,
  teacherSchema,
  examSchema,
  lessonSchema,
  assignmentSchema,
  resultSchema,
  attendanceSchema,
  eventSchema,
  announcementSchema,
  parentSchema,
  gradeSchema,
} from "./formValidationSchema";
import prisma from "./prisma";
import { auth, clerkClient } from "@clerk/nextjs/server";

type currentState = {
  success: boolean;
  error: boolean;
  message?: string;
};


export const createSubject = async (
  currentState: currentState,
  data: subjectSchema
) => {
  try {
    await prisma.subject.create({
      data: {
        name: data.name,
        teachers: {
          connect: data.teacher.map((teacherId) => ({ id: teacherId })),
        },
      },
    });
    revalidatePath("/list/subjects")
    return { success: true, error: false };
  } catch (error) {
    console.error("Error creating subject:", error);
    return { success: false, error: true, message: "" };
  }
};

export const updateSubject = async (
  currentState: currentState,
  data: subjectSchema
) => {
  try {
    await prisma.subject.update({
      where: { id: data.id },
      data: {
        name: data.name,
        teachers: {
          set: data.teacher.map((teacherId) => ({ id: teacherId })),
        },
      },
    });
    revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error updating subject:", error);
    return { success: false, error: true, message: "" };
  }
};

export const deleteSubject = async (
  currentState: currentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  const subjectId = parseInt(id);

  try {
    // Check if there are lessons associated with this subject
    const lessonsCount = await prisma.lesson.count({
      where: { subjectId },
    });

    if (lessonsCount > 0) {
      console.error(
        `Cannot delete subject: ${lessonsCount} lessons are still associated with this subject`
      );
      return {
        success: false,
        error: true,
        message: `Cannot delete subject. There are ${lessonsCount} lessons still associated with this subject. Please reassign them first.`,
      };
    }

    // Use transaction to safely delete the subject and disconnect teachers
    await prisma.$transaction(async (tx) => {
      // Disconnect all teachers from this subject
      await tx.subject.update({
        where: { id: subjectId },
        data: {
          teachers: {
            set: [],
          },
        },
      });

      // Delete the subject
      await tx.subject.delete({
        where: { id: subjectId },
      });
    });

    revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error deleting subject:", error);
    return { success: false, error: true, message: "" };
  }
};


export const createClasst = async (
  currentState: currentState,
  data: classSchema
) => {
  try {
    await prisma.class.create({
      data,
    });
    revalidatePath("/list/classes");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error creating class:", error);
    return { success: false, error: true, message: "" };
  }
};

export const updateClass = async (
  currentState: currentState,
  data: classSchema
) => {
  try {
    await prisma.class.update({
      where: { id: data.id },
      data,
    });
    revalidatePath("/list/classes");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error updating class:", error);
    return { success: false, error: true, message: "" };
  }
};

export const deleteClass = async (
  currentState: currentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  const classId = parseInt(id);

  try {
    // Check if there are students, lessons, events, or announcements associated with this class
    const [studentsCount, lessonsCount, eventsCount, announcementsCount] =
      await Promise.all([
        prisma.student.count({ where: { classId } }),
        prisma.lesson.count({ where: { classId } }),
        prisma.event.count({ where: { classId } }),
        prisma.announcement.count({ where: { classId } }),
      ]);

    if (studentsCount > 0 || lessonsCount > 0) {
      console.error(
        `Cannot delete class: ${studentsCount} students and ${lessonsCount} lessons are still associated with this class`
      );
      return {
        success: false,
        error: true,
        message: `Cannot delete class. There are ${studentsCount} students and ${lessonsCount} lessons still associated with this class. Please reassign them first.`,
      };
    }

    // Use transaction to safely delete the class and its optional associations
    await prisma.$transaction(async (tx) => {
      // Delete optional associations first
      if (eventsCount > 0) {
        await tx.event.deleteMany({
          where: { classId },
        });
      }

      if (announcementsCount > 0) {
        await tx.announcement.deleteMany({
          where: { classId },
        });
      }

      // Finally delete the class
      await tx.class.delete({
        where: { id: classId },
      });
    });

    revalidatePath("/list/classes");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error deleting class:", error);
    return { success: false, error: true, message: "" };
  }
};


export const createTeacher = async (
  currentState: currentState,
  data: teacherSchema
) => {
  try {
    const client = await clerkClient();
    
    // Check if user already exists in Clerk
    const existingUsers = await client.users.getUserList({
      username: [data.username],
    });
    
    let user;
    if (existingUsers.data.length > 0) {
      // Update existing user
      user = existingUsers.data[0];
      await client.users.updateUser(user.id, {
        password: data.password,
        firstName: data.name,
        lastName: data.surName,
        publicMetadata: { role: "teacher" },
      });
    } else {
      // Create new user
      user = await client.users.createUser({
        username: data.username,
        password: data.password,
        firstName: data.name,
        lastName: data.surName,
        publicMetadata: { role: "teacher" },
      });
    }

    // Upsert the teacher in Prisma
    await prisma.teacher.upsert({
      where: { phone: data.phone },
      create: {
        id: user.id,
        username: data.username,
        name: data.name,
        surname: data.surName,
        email: data.email,
        phone: data.phone,
        address: data.address ?? "",
        img: data.img,
        bloodType: data.bloodType,
        sex: data.sex,
        birthday: data.birthday,
        subjects: {
          connect:
            data.subjects?.map((subjectId: string) => ({
              id: parseInt(subjectId),
            })) || [],
        },
        classes: {
          connect:
            data.classes?.map((classId: string) => ({
              id: parseInt(classId),
            })) || [],
        },
      },
      update: {
        name: data.name,
        surname: data.surName,
        email: data.email,
        phone: data.phone,
        address: data.address ?? "",
        img: data.img,
        bloodType: data.bloodType,
        sex: data.sex,
        birthday: data.birthday,
        subjects: {
          set:
            data.subjects?.map((subjectId: string) => ({
              id: parseInt(subjectId),
            })) || [],
        },
        classes: {
          set:
            data.classes?.map((classId: string) => ({
              id: parseInt(classId),
            })) || [],
        },
      },
    });
    
    revalidatePath("/list/teachers");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error creating teacher:", error);
    return { success: false, error: true, message: "" };
  }
};

export const updateTeacher = async (
  currentState: currentState,
  data: teacherSchema
) => {
    // console.log("updateTeacher called with data:", data);
    // console.log("Current state:", currentState);

    if(!data.id) {
        console.log("No ID provided, returning error");
        return { success: false, error: true, message: "" };
    }

  try {
    const client = await clerkClient();
    const user = await client.users.updateUser( data.id, {
      username: data.username,
      ...(data.password !=="" && { password: data.password }),
      firstName: data.name,
      lastName: data.surName,
      publicMetadata: { role: "teacher" },
    });

    await prisma.teacher.update({
      where: { 
        id: data.id 
        },
      data: {
        ...(data.password !=="" && { password: data.password }),
        username: data.username,
        name: data.name,
        surname: data.surName,
        email: data.email,
        phone: data.phone,
        address: data.address ?? "",
        img: data.img,
        bloodType: data.bloodType,
        sex: data.sex,
        birthday: data.birthday,
        subjects: {
          set:
            data.subjects?.map((subjectId: string) => ({
              id: parseInt(subjectId),
            })) || [],
        },
        classes: {
          set:
            data.classes?.map((classId: string) => ({
              id: parseInt(classId),
            })) || [],
        },
      },
    });
    revalidatePath("/list/teachers");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error updating teacher:", error);
    return { success: false, error: true, message: "" };
  }
};

export const deleteTeacher = async (
  currentState: currentState,
  data: FormData
) => {
  const id = data.get("id") as string;

  try {
    const client = await clerkClient();
    await client.users.deleteUser(id);
    
    // Use transaction to safely delete the teacher and its optional associations
    await prisma.teacher.delete({
      // Delete optional associations first
      where: {
        id: id,
      },
    });

    revalidatePath("/list/teachers");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error deleting teacher:", error);
    return { success: false, error: true, message: "" };
  }
};


export const createStudent = async (
  currentState: currentState,
  data: studentSchema
) => {
  try {

    const classItem = await prisma.class.findUnique({
        where: { id: data.classId },
        include: { _count: { select: { students: true } } },
    });

    if (classItem && classItem._count.students >= 30) {
        return {
            success: false,
            error: true,
            message: "Class is full",
        };
    }

    const client = await clerkClient();
    
    // Check if user already exists in Clerk
    const existingUsers = await client.users.getUserList({
      username: [data.username],
    });
    
    let user;
    if (existingUsers.data.length > 0) {
      // Update existing user
      user = existingUsers.data[0];
      await client.users.updateUser(user.id, {
        password: data.password,
        firstName: data.name,
        lastName: data.surName,
        publicMetadata: { role: "student" },
      });
    } else {
      // Create new user
      user = await client.users.createUser({
        username: data.username,
        password: data.password,
        firstName: data.name,
        lastName: data.surName,
        publicMetadata: { role: "student" },
      });
    }

    // Upsert the student in Prisma
    await prisma.student.upsert({
      where: { phone: data.phone },
      create: {
        id: user.id,
        username: data.username,
        name: data.name,
        surname: data.surName,
        email: data.email,
        phone: data.phone,
        address: data.address ?? "",
        img: data.img,
        bloodType: data.bloodType,
        sex: data.sex,
        birthday: data.birthday,
        gradeId: data.gradeId,
        classId: data.classId,
        parentId: data.parentId,

      },
      update: {
        name: data.name,
        surname: data.surName,
        email: data.email,
        phone: data.phone,
        address: data.address ?? "",
        img: data.img,
        bloodType: data.bloodType,
        sex: data.sex,
        birthday: data.birthday,
        gradeId: data.gradeId,
        classId: data.classId,
        parentId: data.parentId,
      },
    });
    
    revalidatePath("/list/students");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error creating student:", error);
    return { success: false, error: true, message: "" };
  }
};

export const updateStudent = async (
  currentState: currentState,
  data: studentSchema
) => {
    if(!data.id) {
        return { success: false, error: true, message: "" };
    }

  try {
    const client = await clerkClient();
    const user = await client.users.updateUser( data.id, {
      username: data.username,
      ...(data.password !=="" && { password: data.password }),
      firstName: data.name,
      lastName: data.surName,
      publicMetadata: { role: "student" },
    });

    await prisma.student.update({
      where: {
        id: data.id
      },
      data: {
        ...(data.password !=="" && { password: data.password }),
        username: data.username,
        name: data.name,
        surname: data.surName,
        email: data.email,
        phone: data.phone,
        address: data.address ?? "",
        img: data.img,
        bloodType: data.bloodType,
        sex: data.sex,
        birthday: data.birthday,
        gradeId: data.gradeId,
        classId: data.classId,
        parentId: data.parentId,
      },
    });
    revalidatePath("/list/students");
    return { success: true, error: false };
  } catch (error) {
    return { success: false, error: true, message: "" };
  }
};

export const deleteStudent = async (
  currentState: currentState,
  data: FormData
) => {
  const id = data.get("id") as string;

  try {
    const client = await clerkClient();
    await client.users.deleteUser(id);

    // Use transaction to safely delete the student and its optional associations
    await prisma.student.delete({
      // Delete optional associations first
      where: {
        id: id,
      },
    });

    revalidatePath("/list/students");
    return { success: true, error: false };
  } catch (error) {
    //console.error("Error deleting student:", error);
    return { success: false, error: true, message: "" };
  }
};

export const createExam = async (
  currentState: currentState,
  data: examSchema
) => {

  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {

    if (role === "teacher") {
    const teacherLesson = await prisma.lesson.findFirst({
        where: {
            teacherId: userId!,
            id: data.lessonId,
        },
    });

    if (!teacherLesson) {
      return { success: false, error: true, message: "You are not assigned to this lesson" };
    }
  }

    await prisma.exam.create({
      data: {
        title: data.title,
        description: data.description || null,
        startTime: data.startTime,
        endTime: data.endTime,
        duration: data.duration ? Number(data.duration) : null,
        maxScore: data.maxScore ? Number(data.maxScore) : null,
        location: data.location || null,
        lessonId: data.lessonId,
      },
    });
    revalidatePath("/list/exams");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error creating exam:", error);
    return { success: false, error: true, message: "" };
  }
};

export const updateExam = async (
  currentState: currentState,
  data: examSchema
) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {

    if (role === "teacher") {
    const teacherLesson = await prisma.lesson.findFirst({
        where: {
            teacherId: userId!,
            id: data.lessonId,
        },
    });

    if (!teacherLesson) {
      return { success: false, error: true, message: "You are not assigned to this lesson" };
    }
  }

    await prisma.exam.update({
      where: { id: data.id },
      data: {
        title: data.title,
        description: data.description || null,
        startTime: data.startTime,
        endTime: data.endTime,
        duration: data.duration ? Number(data.duration) : null,
        maxScore: data.maxScore ? Number(data.maxScore) : null,
        location: data.location || null,
        lessonId: data.lessonId,
      },
    });
    revalidatePath("/list/exams")
    return { success: true, error: false };
  } catch (error) {
    console.error("Error updating exam:", error);
    return { success: false, error: true, message: "" };
  }
};

export const deleteExam = async (
  currentState: currentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  const examId = parseInt(id);

  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
      // Delete the exam
      await prisma.exam.delete({
        where: { id: examId ,
        ...(role === "teacher" ? { teacherId: userId! } : {}),
      },
    });

    revalidatePath("/list/exams");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error deleting exam:", error);
    return { success: false, error: true, message: "" };
  }
};

// ==================== LESSON ACTIONS ====================

export const createLesson = async (
  currentState: currentState,
  data: lessonSchema
) => {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (role !== "admin") {
    return { success: false, error: true, message: "Unauthorized" };
  }

  try {
    await prisma.lesson.create({
      data: {
        name: data.name,
        day: data.day,
        startTime: data.startTime,
        endTime: data.endTime,
        subjectId: data.subjectId,
        classId: data.classId,
        teacherId: data.teacherId,
      },
    });
    revalidatePath("/list/lessons");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error creating lesson:", error);
    return { success: false, error: true, message: "" };
  }
};

export const updateLesson = async (
  currentState: currentState,
  data: lessonSchema
) => {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (role !== "admin") {
    return { success: false, error: true, message: "Unauthorized" };
  }

  try {
    await prisma.lesson.update({
      where: { id: data.id },
      data: {
        name: data.name,
        day: data.day,
        startTime: data.startTime,
        endTime: data.endTime,
        subjectId: data.subjectId,
        classId: data.classId,
        teacherId: data.teacherId,
      },
    });
    revalidatePath("/list/lessons");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error updating lesson:", error);
    return { success: false, error: true, message: "" };
  }
};

export const deleteLesson = async (
  currentState: currentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  const lessonId = parseInt(id);

  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (role !== "admin") {
    return { success: false, error: true, message: "Unauthorized" };
  }

  try {
    const [assignmentsCount, examsCount, attendanceCount] = await Promise.all([
      prisma.assignment.count({ where: { lessonId } }),
      prisma.exam.count({ where: { lessonId } }),
      prisma.attendance.count({ where: { lessonId } }),
    ]);

    if (assignmentsCount > 0 || examsCount > 0 || attendanceCount > 0) {
      return {
        success: false,
        error: true,
        message: `Cannot delete lesson. It has ${assignmentsCount} assignments, ${examsCount} exams, and ${attendanceCount} attendance records. Please remove them first.`,
      };
    }

    await prisma.lesson.delete({
      where: { id: lessonId },
    });

    revalidatePath("/list/lessons");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error deleting lesson:", error);
    return { success: false, error: true, message: "" };
  }
};

// ==================== ASSIGNMENT ACTIONS ====================

export const createAssignment = async (
  currentState: currentState,
  data: any
) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    if (role === "teacher") {
      const teacherLesson = await prisma.lesson.findFirst({
        where: { teacherId: userId!, id: data.lessonId },
      });
      if (!teacherLesson) {
        return { success: false, error: true, message: "You are not assigned to this lesson" };
      }
    }

    await prisma.assignment.create({
      data: {
        title: data.title,
        description: data.description || null,
        startDate: data.startDate,
        dueDate: data.dueDate,
        lessonId: data.lessonId,
        questions: {
          create: (data.questions || []).map((q: any, idx: number) => ({
            questionText: q.questionText,
            questionImage: q.questionImage || null,
            orderIndex: idx,
          })),
        },
      },
    });
    revalidatePath("/list/assignments");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error creating assignment:", error);
    return { success: false, error: true, message: "" };
  }
};

export const updateAssignment = async (
  currentState: currentState,
  data: any
) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    if (role === "teacher") {
      const teacherLesson = await prisma.lesson.findFirst({
        where: { teacherId: userId!, id: data.lessonId },
      });
      if (!teacherLesson) {
        return { success: false, error: true, message: "You are not assigned to this lesson" };
      }
    }

    // Delete existing questions and recreate
    await prisma.assignmentQuestion.deleteMany({
      where: { assignmentId: data.id },
    });

    await prisma.assignment.update({
      where: { id: data.id },
      data: {
        title: data.title,
        description: data.description || null,
        startDate: data.startDate,
        dueDate: data.dueDate,
        lessonId: data.lessonId,
        questions: {
          create: (data.questions || []).map((q: any, idx: number) => ({
            questionText: q.questionText,
            questionImage: q.questionImage || null,
            orderIndex: idx,
          })),
        },
      },
    });
    revalidatePath("/list/assignments");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error updating assignment:", error);
    return { success: false, error: true, message: "" };
  }
};

export const deleteAssignment = async (
  currentState: currentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  const assignmentId = parseInt(id);

  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    const resultsCount = await prisma.result.count({ where: { assignmentId } });
    if (resultsCount > 0) {
      return {
        success: false,
        error: true,
        message: `Cannot delete assignment. It has ${resultsCount} results. Please remove them first.`,
      };
    }

    await prisma.assignment.delete({
      where: {
        id: assignmentId,
        ...(role === "teacher" ? { lesson: { teacherId: userId! } } : {}),
      },
    });

    revalidatePath("/list/assignments");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error deleting assignment:", error);
    return { success: false, error: true, message: "" };
  }
};

// ==================== RESULT ACTIONS ====================

export const createResult = async (
  currentState: currentState,
  data: resultSchema
) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    if (role === "teacher") {
      // Verify teacher owns the lesson related to the exam/assignment
      if (data.examId) {
        const exam = await prisma.exam.findFirst({
          where: { id: data.examId, lesson: { teacherId: userId! } },
        });
        if (!exam) return { success: false, error: true, message: "Unauthorized" };
      }
      if (data.assignmentId) {
        const assignment = await prisma.assignment.findFirst({
          where: { id: data.assignmentId, lesson: { teacherId: userId! } },
        });
        if (!assignment) return { success: false, error: true, message: "Unauthorized" };
      }
    }

    await prisma.result.create({
      data: {
        score: data.score,
        studentId: data.studentId,
        examId: data.examId || null,
        assignmentId: data.assignmentId || null,
      },
    });
    revalidatePath("/list/results");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error creating result:", error);
    return { success: false, error: true, message: "" };
  }
};

export const updateResult = async (
  currentState: currentState,
  data: resultSchema
) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    if (role === "teacher") {
      if (data.examId) {
        const exam = await prisma.exam.findFirst({
          where: { id: data.examId, lesson: { teacherId: userId! } },
        });
        if (!exam) return { success: false, error: true, message: "Unauthorized" };
      }
      if (data.assignmentId) {
        const assignment = await prisma.assignment.findFirst({
          where: { id: data.assignmentId, lesson: { teacherId: userId! } },
        });
        if (!assignment) return { success: false, error: true, message: "Unauthorized" };
      }
    }

    await prisma.result.update({
      where: { id: data.id },
      data: {
        score: data.score,
        studentId: data.studentId,
        examId: data.examId || null,
        assignmentId: data.assignmentId || null,
      },
    });
    revalidatePath("/list/results");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error updating result:", error);
    return { success: false, error: true, message: "" };
  }
};

export const deleteResult = async (
  currentState: currentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  const resultId = parseInt(id);

  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    await prisma.result.delete({
      where: {
        id: resultId,
        ...(role === "teacher"
          ? {
              OR: [
                { exam: { lesson: { teacherId: userId! } } },
                { assignment: { lesson: { teacherId: userId! } } },
              ],
            }
          : {}),
      },
    });

    revalidatePath("/list/results");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error deleting result:", error);
    return { success: false, error: true, message: "" };
  }
};

// ==================== ATTENDANCE ACTIONS ====================

export const createAttendance = async (
  currentState: currentState,
  data: attendanceSchema
) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    if (role === "teacher") {
      const teacherLesson = await prisma.lesson.findFirst({
        where: { teacherId: userId!, id: data.lessonId },
      });
      if (!teacherLesson) {
        return { success: false, error: true, message: "You are not assigned to this lesson" };
      }
    }

    await prisma.attendance.create({
      data: {
        date: data.date,
        studentId: data.studentId,
        lessonId: data.lessonId,
        present: data.present,
      },
    });
    revalidatePath("/list/attendance");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error creating attendance:", error);
    return { success: false, error: true, message: "" };
  }
};

export const updateAttendance = async (
  currentState: currentState,
  data: attendanceSchema
) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    if (role === "teacher") {
      const teacherLesson = await prisma.lesson.findFirst({
        where: { teacherId: userId!, id: data.lessonId },
      });
      if (!teacherLesson) {
        return { success: false, error: true, message: "You are not assigned to this lesson" };
      }
    }

    await prisma.attendance.update({
      where: { id: data.id },
      data: {
        date: data.date,
        studentId: data.studentId,
        lessonId: data.lessonId,
        present: data.present,
      },
    });
    revalidatePath("/list/attendance");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error updating attendance:", error);
    return { success: false, error: true, message: "" };
  }
};

export const deleteAttendance = async (
  currentState: currentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  const attendanceId = parseInt(id);

  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    await prisma.attendance.delete({
      where: {
        id: attendanceId,
        ...(role === "teacher" ? { lesson: { teacherId: userId! } } : {}),
      },
    });

    revalidatePath("/list/attendance");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error deleting attendance:", error);
    return { success: false, error: true, message: "" };
  }
};

// ==================== BULK ATTENDANCE ACTION ====================

export const createBulkAttendance = async (
  data: { lessonId: number; date: string; records: { studentId: string; present: boolean }[] }
) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    if (role !== "admin" && role !== "teacher") {
      return { success: false, error: true, message: "Unauthorized" };
    }

    if (role === "teacher") {
      const teacherLesson = await prisma.lesson.findFirst({
        where: { teacherId: userId!, id: data.lessonId },
      });
      if (!teacherLesson) {
        return { success: false, error: true, message: "You are not assigned to this lesson" };
      }
    }

    const attendanceDate = new Date(data.date);

    // Delete existing attendance for this lesson + date combination
    await prisma.attendance.deleteMany({
      where: {
        lessonId: data.lessonId,
        date: attendanceDate,
      },
    });

    // Create all records
    await prisma.attendance.createMany({
      data: data.records.map((record) => ({
        date: attendanceDate,
        studentId: record.studentId,
        lessonId: data.lessonId,
        present: record.present,
      })),
    });

    revalidatePath("/list/attendance");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error creating bulk attendance:", error);
    return { success: false, error: true, message: "Failed to save attendance" };
  }
};

// ==================== EVENT ACTIONS ====================

export const createEvent = async (
  currentState: currentState,
  data: eventSchema
) => {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (role !== "admin") {
    return { success: false, error: true, message: "Unauthorized" };
  }

  try {
    await prisma.event.create({
      data: {
        title: data.title,
        description: data.description,
        startTime: data.startTime,
        endTime: data.endTime,
        classId: data.classId || null,
      },
    });
    revalidatePath("/list/events");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error creating event:", error);
    return { success: false, error: true, message: "" };
  }
};

export const updateEvent = async (
  currentState: currentState,
  data: eventSchema
) => {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (role !== "admin") {
    return { success: false, error: true, message: "Unauthorized" };
  }

  try {
    await prisma.event.update({
      where: { id: data.id },
      data: {
        title: data.title,
        description: data.description,
        startTime: data.startTime,
        endTime: data.endTime,
        classId: data.classId || null,
      },
    });
    revalidatePath("/list/events");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error updating event:", error);
    return { success: false, error: true, message: "" };
  }
};

export const deleteEvent = async (
  currentState: currentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  const eventId = parseInt(id);

  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (role !== "admin") {
    return { success: false, error: true, message: "Unauthorized" };
  }

  try {
    await prisma.event.delete({
      where: { id: eventId },
    });

    revalidatePath("/list/events");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error deleting event:", error);
    return { success: false, error: true, message: "" };
  }
};

// ==================== ANNOUNCEMENT ACTIONS ====================

export const createAnnouncement = async (
  currentState: currentState,
  data: announcementSchema
) => {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (role !== "admin") {
    return { success: false, error: true, message: "Unauthorized" };
  }

  try {
    await prisma.announcement.create({
      data: {
        title: data.title,
        description: data.description,
        date: data.date,
        classId: data.classId || null,
      },
    });
    revalidatePath("/list/announcements");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error creating announcement:", error);
    return { success: false, error: true, message: "" };
  }
};

export const updateAnnouncement = async (
  currentState: currentState,
  data: announcementSchema
) => {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (role !== "admin") {
    return { success: false, error: true, message: "Unauthorized" };
  }

  try {
    await prisma.announcement.update({
      where: { id: data.id },
      data: {
        title: data.title,
        description: data.description,
        date: data.date,
        classId: data.classId || null,
      },
    });
    revalidatePath("/list/announcements");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error updating announcement:", error);
    return { success: false, error: true, message: "" };
  }
};

export const deleteAnnouncement = async (
  currentState: currentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  const announcementId = parseInt(id);

  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (role !== "admin") {
    return { success: false, error: true, message: "Unauthorized" };
  }

  try {
    await prisma.announcement.delete({
      where: { id: announcementId },
    });

    revalidatePath("/list/announcements");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error deleting announcement:", error);
    return { success: false, error: true, message: "" };
  }
};

// ==================== PARENT ACTIONS ====================

export const createParent = async (
  currentState: currentState,
  data: parentSchema
) => {
  try {
    const client = await clerkClient();
    let user;

    const existingUsers = await client.users.getUserList({
      username: [data.username],
    });

    if (existingUsers.data.length > 0) {
       user = existingUsers.data[0];
       await client.users.updateUser(user.id, {
         password: data.password,
         firstName: data.name,
         lastName: data.surname,
         publicMetadata: { role: "parent" },
       });
    } else {
      user = await client.users.createUser({
        username: data.username,
        password: data.password,
        firstName: data.name,
        lastName: data.surname,
        publicMetadata: { role: "parent" },
      });
    }

    await prisma.parent.upsert({
        where: { id: user.id },
        create: {
            id: user.id,
            username: data.username,
            name: data.name,
            surname: data.surname,
            email: data.email,
            phone: data.phone,
            address: data.address,
            students: {
                connect: data.students?.map((studentId) => ({ id: studentId })) || [],
            }
        },
        update: {
            username: data.username,
            name: data.name,
            surname: data.surname,
            email: data.email,
            phone: data.phone,
            address: data.address,
            students: {
                set: data.students?.map((studentId) => ({ id: studentId })) || [],
            }
        }
    });

    revalidatePath("/list/parents");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error creating parent:", error);
    const message = error instanceof Error ? error.message : "Something went wrong!";
    // Check for Clerk specific errors if possible, or Prisma errors
    return { success: false, error: true, message };
  }
};

export const updateParent = async (
  currentState: currentState,
  data: parentSchema
) => {
  try {
    const client = await clerkClient();
    
    if (data.password) {
        await client.users.updateUser(data.id!, {
            password: data.password,
            firstName: data.name,
            lastName: data.surname,
        });
    } else {
        await client.users.updateUser(data.id!, {
            firstName: data.name,
            lastName: data.surname,
        });
    }

    await prisma.parent.update({
      where: { id: data.id },
      data: {
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email,
        phone: data.phone,
        address: data.address,
        students: {
            set: data.students?.map((studentId) => ({ id: studentId })) || [],
        }
      },
    });

    revalidatePath("/list/parents");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error updating parent:", error);
    const message = error instanceof Error ? error.message : "Something went wrong!";
    return { success: false, error: true, message };
  }
};

export const deleteParent = async (
  currentState: currentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    const client = await clerkClient();

    await client.users.deleteUser(id);

    await prisma.parent.delete({
      where: { id: id },
    });

    revalidatePath("/list/parents");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error deleting parent:", error);
    return { success: false, error: true, message: "" };
  }
};

// ========== GRADE ACTIONS ==========

export const createGrade = async (
  currentState: currentState,
  data: gradeSchema
) => {
  try {
    await prisma.grade.create({
      data: {
        level: data.level,
      },
    });
    revalidatePath("/list/grades");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error creating grade:", error);
    return { success: false, error: true, message: "Failed to create grade. Level may already exist." };
  }
};

export const updateGrade = async (
  currentState: currentState,
  data: gradeSchema
) => {
  try {
    await prisma.grade.update({
      where: { id: data.id },
      data: {
        level: data.level,
      },
    });
    revalidatePath("/list/grades");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error updating grade:", error);
    return { success: false, error: true, message: "Failed to update grade." };
  }
};

export const deleteGrade = async (
  currentState: currentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.grade.delete({
      where: { id: parseInt(id) },
    });
    revalidatePath("/list/grades");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error deleting grade:", error);
    return { success: false, error: true, message: "Cannot delete grade with existing classes or students." };
  }
};

// ========== EXERCISE ACTIONS ==========

export const createExercise = async (
  currentState: currentState,
  data: any
) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    if (role === "teacher") {
      const teacherLesson = await prisma.lesson.findFirst({
        where: { teacherId: userId!, id: data.lessonId },
      });
      if (!teacherLesson) {
        return { success: false, error: true, message: "You are not assigned to this lesson" };
      }
    }

    await prisma.exercise.create({
      data: {
        title: data.title,
        description: data.description || null,
        startDate: data.startDate,
        dueDate: data.dueDate,
        lessonId: data.lessonId,
        questions: {
          create: (data.questions || []).map((q: any, idx: number) => ({
            questionText: q.questionText,
            questionImage: q.questionImage || null,
            orderIndex: idx,
          })),
        },
      },
    });
    revalidatePath("/list/exercises");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error creating exercise:", error);
    return { success: false, error: true, message: "" };
  }
};

export const updateExercise = async (
  currentState: currentState,
  data: any
) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    if (role === "teacher") {
      const teacherLesson = await prisma.lesson.findFirst({
        where: { teacherId: userId!, id: data.lessonId },
      });
      if (!teacherLesson) {
        return { success: false, error: true, message: "You are not assigned to this lesson" };
      }
    }

    // Delete existing questions and recreate
    await prisma.exerciseQuestion.deleteMany({
      where: { exerciseId: data.id },
    });

    await prisma.exercise.update({
      where: { id: data.id },
      data: {
        title: data.title,
        description: data.description || null,
        startDate: data.startDate,
        dueDate: data.dueDate,
        lessonId: data.lessonId,
        questions: {
          create: (data.questions || []).map((q: any, idx: number) => ({
            questionText: q.questionText,
            questionImage: q.questionImage || null,
            orderIndex: idx,
          })),
        },
      },
    });
    revalidatePath("/list/exercises");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error updating exercise:", error);
    return { success: false, error: true, message: "" };
  }
};

export const deleteExercise = async (
  currentState: currentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  const exerciseId = parseInt(id);

  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    await prisma.exercise.delete({
      where: {
        id: exerciseId,
        ...(role === "teacher" ? { lesson: { teacherId: userId! } } : {}),
      },
    });

    revalidatePath("/list/exercises");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error deleting exercise:", error);
    return { success: false, error: true, message: "" };
  }
};

// ==================== BULK RESULT ACTIONS ====================







export const bulkCreateResults = async (
  currentState: currentState,
  data: {
    examId?: number;
    assignmentId?: number;
    results: { studentId: string; score: number }[];
  }
) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (role !== "admin" && role !== "teacher") {
    return { success: false, error: true, message: "Unauthorized" };
  }

  try {
    if (role === "teacher") {
      const lessonId = data.examId
        ? (await prisma.exam.findUnique({ where: { id: data.examId }, select: { lessonId: true } }))?.lessonId
        : data.assignmentId
        ? (await prisma.assignment.findUnique({ where: { id: data.assignmentId }, select: { lessonId: true } }))?.lessonId
        : null;

       if (!lessonId) return { success: false, error: true, message: "Invalid exam or assignment" };

      const teacherLesson = await prisma.lesson.findFirst({
        where: { teacherId: userId!, id: lessonId },
      });

      if (!teacherLesson) {
        return { success: false, error: true, message: "You are not authorized for this lesson" };
      }
    }

    await prisma.$transaction(async (tx) => {
      for (const result of data.results) {
        const whereClause = {
            studentId: result.studentId,
            ...(data.examId ? { examId: data.examId } : {}),
            ...(data.assignmentId ? { assignmentId: data.assignmentId } : {}),
        };

        const existing = await tx.result.findFirst({
            where: whereClause
        });

        if (existing) {
            await tx.result.update({
                where: { id: existing.id },
                data: { score: result.score }
            });
        } else {
            await tx.result.create({
                data: {
                    studentId: result.studentId,
                    score: result.score,
                    examId: data.examId || null,
                    assignmentId: data.assignmentId || null,
                }
            });
        }
      }
    });

    revalidatePath("/list/results");
    return { success: true, error: false };
  } catch (error) {
    console.error("Error in bulkCreateResults:", error);
    return { success: false, error: true, message: "Error saving results" };
  }
};

export const getClassData = async (classId: number) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    const exams = await prisma.exam.findMany({
      where: {
        lesson: {
          classId: classId,
          ...(role === "teacher" ? { teacherId: userId! } : {}),
        },
      },
      select: { id: true, title: true },
    });

    const assignments = await prisma.assignment.findMany({
      where: {
        lesson: {
          classId: classId,
          ...(role === "teacher" ? { teacherId: userId! } : {}),
        },
      },
      select: { id: true, title: true },
    });

    const students = await prisma.student.findMany({
      where: { classId: classId },
      select: { id: true, name: true, surname: true },
      orderBy: { surname: "asc" },
    });

    return { exams, assignments, students };
  } catch (error) {
    console.error("Error fetching class data:", error);
    return { exams: [], assignments: [], students: [] };
  }
};
