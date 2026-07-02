import { UserButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import { Search, Bell, MessageSquare } from "lucide-react";

const Navbar = async () => {
  const user = await currentUser();

  return (
    <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="flex items-center justify-between px-6 py-3">
        {/* SEARCH BAR */}
        <div className="hidden md:flex items-center gap-2.5 bg-gray-50 rounded-lg px-3.5 py-2 w-[280px] border border-gray-100 focus-within:border-blue-200 focus-within:ring-2 focus-within:ring-blue-50 transition-all">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            className="w-full bg-transparent outline-none text-sm text-gray-700 placeholder:text-gray-400"
          />
        </div>

        {/* ICONS AND USER */}
        <div className="flex items-center gap-4 ml-auto">
          {/* Messages */}
          <button className="relative w-9 h-9 rounded-lg bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition-colors border border-gray-100">
            <MessageSquare className="w-4 h-4 text-gray-500" />
          </button>

          {/* Notifications */}
          <button className="relative w-9 h-9 rounded-lg bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition-colors border border-gray-100">
            <Bell className="w-4 h-4 text-gray-500" />
            <span className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center bg-blue-600 text-white rounded-full text-[9px] font-bold">
              3
            </span>
          </button>

          {/* Divider */}
          <div className="w-px h-7 bg-gray-200" />

          {/* User Info */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-semibold text-gray-800 leading-tight">
                {user?.firstName} {user?.lastName}
              </span>
              <span className="text-[10px] text-gray-400 font-medium capitalize">
                {user?.publicMetadata.role as string}
              </span>
            </div>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-9 h-9",
                },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
