import prisma from "@/lib/prisma"
import Image from "next/image"

const UserCards = async ({
  type,
}: {
  type: "admin" | "teacher" | "student" | "parent"
}) => {

  const modelMap: Record<typeof type, any> = {
    admin: prisma.admin,
    teacher: prisma.teacher,
    student: prisma.student,
    parent: prisma.parent,
  };

  let data = 0;
  try {
    if (modelMap[type]) {
      data = await modelMap[type].count();
    } else {
      console.error(`Model for type "${type}" is not defined`);
    }
  } catch (error) {
    console.error(`Error counting ${type} records:`, error);
  }

  return (
    <div className='rounded-2xl odd:bg-lamaPurple even:bg-lamaYellow p-4 flex-1 min-w-[130px]'>
      <div className="flex justify-between items-center">
        <span className="text-[10px] bg-white px-2 py-1 rounded-full text-green-600">
          2024/25
        </span>
        <Image src="/more.png" alt="" width={20} height={20}/>
      </div>
      <h1 className="text-2xl font-semibold my-4">{data}</h1>
      <h2 className="capitalize text-sm font-medium text-gray-500">{type}</h2>
    </div>
  )
}

export default UserCards