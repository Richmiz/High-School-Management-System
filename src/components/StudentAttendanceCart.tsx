import prisma from "@/lib/prisma";
import React from "react";

const StudentAttendanceCart = async ({id}: {id: string}) => {

    const attendance = await prisma.attendance.findMany({
        where: { 
            studentId: id,
            date: { 
                gte: new Date(new Date().getFullYear(), 0, 1) // greater than last year
            }
        },
    });

    const totalDays = attendance.length;
    const presentDays = attendance.filter((day) => day.present).length;
    const attendancePercentage = totalDays === 0 ? 0 : Math.round((presentDays / totalDays) * 100);
  return (
    <div>
      <h1 className="text-xl font-semibold">{attendancePercentage || "-"}%</h1>
      <span className="text-sm text-gray-400">Attendance</span>
    </div>
  );
};

export default StudentAttendanceCart;
