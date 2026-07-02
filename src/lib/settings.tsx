export const ITEM_PER_PAGE = 10;

type RouteAccessMaP = {
  [key: string]: string[];
};

export const routeAccessMap: RouteAccessMaP = {
    "/admin(.*)": ["admin"],
    "/student(.*)": ["student"],
    "/teacher(.*)": ["teacher"],
    "/parent(.*)": ["parent"],
    "/list/teachers": ["admin", "teacher"],
    "/list/students": ["admin", "teacher"],
    "/list/parents": ["admin", "teacher"],
    "/list/subjects": ["admin"],
    "/list/classes": ["admin", "teacher"],
    "/list/exams": ["admin", "teacher", "student", "parent"],
    "/list/exams/(.*)": ["admin", "teacher", "student", "parent"],
    "/list/assignments": ["admin", "teacher", "student", "parent"],
    "/list/results": ["admin", "teacher", "student", "parent"],
    "/list/results/(.*)": ["admin", "teacher", "student", "parent"],
    "/list/attendance": ["admin", "teacher", "student", "parent"],
    "/list/attendance/take": ["admin", "teacher"],
    "/list/events": ["admin", "teacher", "student", "parent"],
    "/list/events/(.*)": ["admin", "teacher", "student", "parent"],
    "/list/announcements": ["admin", "teacher", "student", "parent"],
    "/list/announcements/(.*)": ["admin", "teacher", "student", "parent"],
    "/list/finance": ["admin"],
    "/list/finance/fees": ["admin"],
    "/list/finance/collect": ["admin"],
    "/list/finance/payments": ["admin"],
    "/profile": ["admin", "teacher", "student", "parent"],
    "/settings": ["admin", "teacher", "student", "parent"],
  };