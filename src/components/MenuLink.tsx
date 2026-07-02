"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";

const MenuLink = ({
  href,
  icon,
  label,
}: {
  href: string;
  icon: string;
  label: string;
}) => {
  const pathname = usePathname();
  const isActive = pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <Link
      href={href}
      className={`flex items-center justify-center lg:justify-start gap-4 py-2 md:px-2 rounded-md transition-colors ${
        isActive
          ? "bg-lamaSkyLight text-blue-600 font-medium"
          : "text-gray-500 hover:bg-lamaSkyLight"
      }`}
    >
      <Image src={icon} alt="" width={20} height={20} />
      <span className="hidden lg:block">{label}</span>
    </Link>
  );
};

export default MenuLink;
