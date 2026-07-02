import { auth } from "@clerk/nextjs/server";
import FormModal from "./FormModal";
import prisma from "@/lib/prisma";

export type FormContainerProps = {
  table:
    | "teacher"
    | "student"
    | "parent"
    | "subject"
    | "class"
    | "lesson"
    | "exam"
    | "assignment"
    | "result"
    | "attendance"
    | "event"
    | "announcement"
    | "fee"
    | "grade"
    | "exercise";
  type: "create" | "update" | "delete";
  data?: any;
  id?: number | string;
};

const FormContainer = async ({ table, type, data, id }: FormContainerProps) => {
  let relatedData = {};

  if (type !== "delete") {
    switch (table) {
      case "parent":
        const parentStudents = await prisma.student.findMany({
          select: { id: true, name: true, surname: true },
        });
        relatedData = { students: parentStudents };
        break;

      case "subject":
        const subjectTeachers = await prisma.teacher.findMany({
          select: {
            id: true,
            name: true,
            surname: true,
          },
        });
        relatedData = { teachers: subjectTeachers };
        break;
      case "class":
        const classGrades = await prisma.grade.findMany({
          select: {
            id: true,
            level: true,
          },
        });
        const classTeachers = await prisma.teacher.findMany({
          select: {
            id: true,
            name: true,
            surname: true,
          },
        });
        relatedData = { teachers: classTeachers, grades: classGrades };
        break;
      case "teacher":
        const teacherSubjects = await prisma.subject.findMany({
          select: {
            id: true,
            name: true,
          },
        });
        const teacherClasses = await prisma.class.findMany({
          select: {
            id: true,
            name: true,
          },
        });
        if (type === "update" && data && data.id) {
          try {
            const teacherWithRelations = await prisma.teacher.findUnique({
              where: { id: data.id },
              select: {
                id: true,
                subjects: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
                classes: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            });
            data.subjects = teacherWithRelations?.subjects || [];
            data.classes = teacherWithRelations?.classes || [];
          } catch (e) {
            console.error("Error fetching teacher relations:", e);
            data.subjects = [];
            data.classes = [];
          }
        }
        relatedData = { subjects: teacherSubjects, classes: teacherClasses };
        break;
      case "student":
        const studentGrades = await prisma.grade.findMany({
          select: {
            id: true,
            level: true,
          },
        });
        const studentClasses = await prisma.class.findMany({
          include: {
            _count: { select: { students: true } },
          },
        });

        relatedData = { grades: studentGrades, classes: studentClasses };
        break;

      case "exam":
        const { userId, sessionClaims } = await auth();
        const role = (
          sessionClaims?.metadata as {
            role?: "admin" | "teacher" | "student" | "parent";
          }
        )?.role;

        const examLesson = await prisma.lesson.findMany({
          where: {
            ...(role === "teacher" ? { teacherId: userId! } : {}),
          },
          select: { id: true, name: true, subjectId: true, classId: true },
        });
        const examSubjects = await prisma.subject.findMany({
          select: { id: true, name: true },
        });
        const examClasses = await prisma.class.findMany({
          where: {
            ...(role === "teacher"
              ? { lessons: { some: { teacherId: userId! } } }
              : {}),
          },
          select: { id: true, name: true },
        });

        relatedData = {
          lessons: examLesson,
          subjects: examSubjects,
          classes: examClasses,
        };
        break;

      case "lesson":
        const lessonSubjects = await prisma.subject.findMany({
          select: { id: true, name: true },
        });
        const lessonClasses = await prisma.class.findMany({
          select: { id: true, name: true },
        });
        const lessonTeachers = await prisma.teacher.findMany({
          select: { id: true, name: true, surname: true },
        });
        relatedData = {
          subjects: lessonSubjects,
          classes: lessonClasses,
          teachers: lessonTeachers,
        };
        break;

      case "assignment":
        const { userId: assignmentUserId, sessionClaims: assignmentClaims } =
          await auth();
        const assignmentRole = (
          assignmentClaims?.metadata as {
            role?: "admin" | "teacher" | "student" | "parent";
          }
        )?.role;

        const assignmentLessons = await prisma.lesson.findMany({
          where: {
            ...(assignmentRole === "teacher"
              ? { teacherId: assignmentUserId! }
              : {}),
          },
          select: { id: true, name: true, subjectId: true, classId: true },
        });
        const assignmentSubjects = await prisma.subject.findMany({
          select: { id: true, name: true },
        });
        const assignmentClasses = await prisma.class.findMany({
          where: {
            ...(assignmentRole === "teacher"
              ? { lessons: { some: { teacherId: assignmentUserId! } } }
              : {}),
          },
          select: { id: true, name: true },
        });
        relatedData = {
          lessons: assignmentLessons,
          subjects: assignmentSubjects,
          classes: assignmentClasses,
        };
        break;

      case "result":
        const resultStudents = await prisma.student.findMany({
          select: { id: true, name: true, surname: true },
        });
        const resultExams = await prisma.exam.findMany({
          select: { id: true, title: true },
        });
        const resultAssignments = await prisma.assignment.findMany({
          select: { id: true, title: true },
        });
        relatedData = {
          students: resultStudents,
          exams: resultExams,
          assignments: resultAssignments,
        };
        break;

      case "attendance":
        const { userId: attendanceUserId, sessionClaims: attendanceClaims } =
          await auth();
        const attendanceRole = (
          attendanceClaims?.metadata as {
            role?: "admin" | "teacher" | "student" | "parent";
          }
        )?.role;

        const attendanceStudents = await prisma.student.findMany({
          select: { id: true, name: true, surname: true, classId: true },
        });
        const attendanceLessons = await prisma.lesson.findMany({
          where: {
            ...(attendanceRole === "teacher"
              ? { teacherId: attendanceUserId! }
              : {}),
          },
          select: { id: true, name: true, subjectId: true, classId: true },
        });
        const attendanceClasses = await prisma.class.findMany({
          where: {
            ...(attendanceRole === "teacher"
              ? { lessons: { some: { teacherId: attendanceUserId! } } }
              : {}),
          },
          select: { id: true, name: true },
        });
        relatedData = {
          students: attendanceStudents,
          lessons: attendanceLessons,
          classes: attendanceClasses,
        };
        break;

      case "event":
        const eventClasses = await prisma.class.findMany({
          select: { id: true, name: true },
        });
        relatedData = { classes: eventClasses };
        break;

      case "announcement":
        const announcementClasses = await prisma.class.findMany({
          select: { id: true, name: true },
        });
        relatedData = { classes: announcementClasses };
        break;

      case "fee":
        const feeGrades = await prisma.grade.findMany({
          select: { id: true, level: true },
        });
        const feeClasses = await prisma.class.findMany({
          select: { id: true, name: true },
        });
        relatedData = { grades: feeGrades, classes: feeClasses };
        break;

      case "exercise":
        const { userId: exerciseUserId, sessionClaims: exerciseClaims } =
          await auth();
        const exerciseRole = (
          exerciseClaims?.metadata as {
            role?: "admin" | "teacher" | "student" | "parent";
          }
        )?.role;

        const exerciseLessons = await prisma.lesson.findMany({
          where: {
            ...(exerciseRole === "teacher"
              ? { teacherId: exerciseUserId! }
              : {}),
          },
          select: { id: true, name: true, subjectId: true, classId: true },
        });
        const exerciseSubjects = await prisma.subject.findMany({
          select: { id: true, name: true },
        });
        const exerciseClasses = await prisma.class.findMany({
          where: {
            ...(exerciseRole === "teacher"
              ? { lessons: { some: { teacherId: exerciseUserId! } } }
              : {}),
          },
          select: { id: true, name: true },
        });
        relatedData = {
          lessons: exerciseLessons,
          subjects: exerciseSubjects,
          classes: exerciseClasses,
        };
        break;

      default:
        break;
    }
  }

  return (
    <div>
      <FormModal
        table={table}
        type={type}
        data={data}
        id={id}
        relatedData={relatedData}
      />
    </div>
  );
};

export default FormContainer;
