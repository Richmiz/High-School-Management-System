import React from 'react'
import AttendanceChart from './AttendanceChart'
import Image from 'next/image'
import prisma from '@/lib/prisma';

const AttendanceChartContainer = async () => {
    try {
        const today = new Date();
        const dayOfWeek = today.getDay();
        const daysSinceLastMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; 

        const lastMonday = new Date(today);
        //lastMonday.setDate(today.getDate() - daysSinceLastMonday);
        lastMonday.setUTCHours(0, 0, 0, 0);

        const resData = await prisma.attendance.findMany({
            where: {
                date: {
                    gte: lastMonday,
                },
            },
            select: {
                date: true,
                present: true,
            },
        });
        //console.log("Raw attendance data:", resData);

        const daysOfWeek = [ "Mon", "Tue", "Wed", "Thu", "Fri" ];

        const attendanceMap : {[key: string]: { present: number, absent: number }} = {
            Mon: { present: 0, absent: 0 },
            Tue: { present: 0, absent: 0 },
            Wed: { present: 0, absent: 0 },
            Thu: { present: 0, absent: 0 },
            Fri: { present: 0, absent: 0 },
        };

        resData.forEach((item) => {
            const itemDate = new Date(item.date);
            const itemDayOfWeek = itemDate.getDay(); // 0 = Sunday, 1 = Monday, etc.

            if (itemDayOfWeek >= 1 && itemDayOfWeek <= 5) {
                const dayName = daysOfWeek[itemDayOfWeek - 1];

                if (item.present) {
                    attendanceMap[dayName].present += 1;
                } else {
                    attendanceMap[dayName].absent += 1;
                }
            }
        });

        const data = daysOfWeek.map((day) => ({
            name: day,
            present: attendanceMap[day].present,
            absent: attendanceMap[day].absent,
        }));

        //console.log("Attendance data:", data);
        return (
            <div className='bg-white rounded-lg p-4 h-full'>
                <div className='flex justify-between items-center'>
                    <h1 className='text-lg font-semibold'>Attendance Chart</h1>
                    <Image src="/moreDark.png" alt="" width={20} height={20} />
                </div>
                <AttendanceChart data={data}/>
            </div>
        );
    } catch (error) {
        console.error("Error fetching attendance data:", error);
        return <div>Error loading attendance data</div>;
    } finally {
        // Important: disconnect from Prisma to prevent connection leaks
        await prisma.$disconnect();
    }
}

export default AttendanceChartContainer