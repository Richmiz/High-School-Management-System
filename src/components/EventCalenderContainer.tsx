import Image from "next/image";
import Link from "next/link";
import React from "react";
import EventList from "./EventList";
import EventCalendar from "./EventCalendar";

const EventCalenderContainer = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { date } = searchParams;

  return (
    <div className="bg-white p-4 rounded-md shadow-md">
      <EventCalendar />
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold my-4">Events</h1>
        <div className="flex items-center gap-2">
          <Link href="/list/events" className="text-xs text-gray-400">
            View All
          </Link>
          {/* <Image
            src="/moreDark.png"
            width={20}
            height={20}
            alt=""
            className="cursor-pointer"
          /> */}
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <EventList dateParam={date} />
      </div>
    </div>
  );
};

export default EventCalenderContainer;
