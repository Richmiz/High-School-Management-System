import { auth } from "@clerk/nextjs/server";



const currentWorkWeek = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();

    const startOfWeek = new Date(today);

    if (dayOfWeek === 0) {
        startOfWeek.setDate(today.getDate() + 1);
    }
    if (dayOfWeek === 6) {
        startOfWeek.setDate(today.getDate() + 2);
    } else {
        startOfWeek.setDate(today.getDate() - (dayOfWeek - 1));
    }
    startOfWeek.setHours(0, 0, 0, 0);

    return {
        startOfWeek,
    };
};

export const adjustScheduleToWorkWeek = (lessons: {title: string; start: Date; end: Date}[])
: {
    title: string;
    start: Date;
    end: Date;
}[] => {
    const { startOfWeek } = currentWorkWeek();

    return lessons.map((lesson) => {
        const lessonDayOfWeek = lesson.start.getDay();

        const daysFromMonday = lessonDayOfWeek === 0 ? 6 : lessonDayOfWeek - 1;

        const adjustedStartDate = new Date(startOfWeek);
        adjustedStartDate.setDate(startOfWeek.getDate() + daysFromMonday);
        const adjustedEndDate = new Date(adjustedStartDate);
        adjustedStartDate.setHours(
            lesson.start.getHours(), 
            lesson.start.getMinutes(), 
            lesson.start.getSeconds(),
        );

        adjustedEndDate.setHours(
            lesson.end.getHours(), 
            lesson.end.getMinutes(), 
            lesson.end.getSeconds(),
        );

        return {
            title: lesson.title,
            start: adjustedStartDate,
            end: adjustedEndDate,
        };
    })
}

import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}