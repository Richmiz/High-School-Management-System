import Pagination from "@/components/Pagination";
import TableSearch from "@/components/TableSearch";
import Table from "@/components/Table";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@prisma/client";
import Link from "next/link";
import { Eye } from "lucide-react";
import FormContainer from "@/components/FormContainer";

const ExercisesListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;
  const currentUserId = userId;

  const { page, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;

  // Build query
  const query: Prisma.ExerciseWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (!value) continue;
      switch (key) {
        case "search":
          query.title = { contains: value, mode: "insensitive" };
          break;
        case "lessonId":
          query.lessonId = parseInt(value);
          break;
      }
    }
  }

  // Role-based filtering
  switch (role) {
    case "teacher":
      query.lesson = { teacherId: currentUserId! };
      break;
    case "student":
      query.lesson = {
        class: { students: { some: { id: currentUserId! } } },
      };
      break;
    case "parent":
      query.lesson = {
        class: { students: { some: { parentId: currentUserId! } } },
      };
      break;
  }

  const columns = [
    { header: "Title", accessor: "title" },
    {
      header: "Lesson",
      accessor: "lesson",
      className: "hidden md:table-cell",
    },
    {
      header: "Class",
      accessor: "class",
      className: "hidden md:table-cell",
    },
    {
      header: "Due Date",
      accessor: "dueDate",
      className: "hidden md:table-cell",
    },
    {
      header: "Actions",
      accessor: "action",
    },
  ];

  const renderRow = (item: any) => (
    <tr
      key={item.id}
      className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
    >
      <td className="p-4">{item.title}</td>
      <td className="hidden md:table-cell p-4">{item.lesson.name}</td>
      <td className="hidden md:table-cell p-4">{item.lesson.class.name}</td>
      <td className="hidden md:table-cell p-4">
        {new Date(item.dueDate).toLocaleDateString("en-US")}
      </td>
      <td>
        <div className="flex items-center gap-2">
          <Link
            href={`/list/exercises/${item.id}`}
            className="w-7 h-7 flex items-center justify-center rounded-full bg-lamaSky hover:opacity-80 transition-opacity"
            title="View Exercise"
          >
            <Eye className="w-4 h-4" />
          </Link>
          {(role === "admin" || role === "teacher") && (
            <>
              <FormContainer table="exercise" type="update" data={item} />
              <FormContainer table="exercise" type="delete" id={item.id} />
            </>
          )}
        </div>
      </td>
    </tr>
  );

  const [data, count] = await prisma.$transaction([
    prisma.exercise.findMany({
      where: query,
      include: {
        lesson: {
          select: {
            name: true,
            class: { select: { name: true } },
          },
        },
      },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
      orderBy: { dueDate: "desc" },
    }),
    prisma.exercise.count({ where: query }),
  ]);

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      <div className="flex justify-between items-center">
        <h1 className="hidden md:block text-lg font-semibold">All Exercises</h1>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-4 self-end">
            {(role === "admin" || role === "teacher") && (
              <FormContainer table="exercise" type="create" />
            )}
          </div>
        </div>
      </div>
      <Table columns={columns} renderRow={renderRow} data={data} />
      <Pagination page={p} count={count} />
    </div>
  );
};

export default ExercisesListPage;
