import prisma from "@/lib/prisma"
import WeeklySchedule from "./WeeklySchedule"
import { adjustScheduleToWorkWeek } from '@/lib/utils'

const BigCalenderContainer = async ({
    type,
    id,
} :{
    type: "teacherId" | "classId",
    id: string | number
}) => {

    const dataRes = await prisma.lesson.findMany({
        where: {
            ...(type === "teacherId"
                ? { teacherId: id as string }
                : { classId: id as number }),
        }
    })

    const data = dataRes.map(lesson => ({
        title: lesson.name,
        start: lesson.startTime,
        end: lesson.endTime,
    }))

    const schedule = adjustScheduleToWorkWeek(data)

  return <WeeklySchedule data={schedule} />
}

export default BigCalenderContainer
