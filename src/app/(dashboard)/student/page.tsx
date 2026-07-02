import Annoucement from "@/components/Annoucement";
import EventCalendar from "@/components/EventCalendar";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import BigCalenderContainer from "@/components/BigCalenderContainer";

const StudentPage = async () => {
  const { userId } = await auth();

  const classItem = await prisma.class.findMany({
    where: {
      students: {
        some: {
          id: userId!,
        },
      },
    },
  });

  return (
    <div className="p-4 flex gap-4 flex-col xl:flex-row">
      {/* LEFT */}
      <div className="w-full xl:w-2/3">
        <div className="bg-white rounded-xl p-4">
          <h1 className="text-lg font-semibold mb-4">Schedule (4A)</h1>
          {classItem.length > 0 ? (
            <BigCalenderContainer type="classId" id={classItem[0].id} />
          ) : (
            <p className="text-gray-500">Class not found!</p>
          )}
        </div>
      </div>
      {/* RIGHT */}
      <div className="w-full xl:w-1/3 flex flex-col gap-8">
        <EventCalendar />
        <Annoucement />
      </div>
    </div>
  );
};

export default StudentPage;
