import Annoucement from "@/components/Annoucement"
import BigCalenderContainer from "@/components/BigCalenderContainer"
import { auth } from "@clerk/nextjs/server"

const TeacherPage = async () => {

  const { userId } = await auth()

  return (
    <div className='flex-1 p-4 flex gap-4 flex-col xl:flex-row'>
      {/* LEFT */}
      <div className="w-full xl:w-2/3">
        <div className="bg-white rounded-xl p-4">
          <h1 className="text-lg font-semibold mb-4">Schedule</h1>
          <BigCalenderContainer type="teacherId" id={userId!}/>
        </div>
      </div>
      {/* RIGHT */}
      <div className="w-full xl:w-1/3 flex flex-col gap-8">
        <Annoucement/>
      </div>
    </div>
  )
}

export default TeacherPage