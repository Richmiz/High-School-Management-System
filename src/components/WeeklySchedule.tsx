"use client";

const DAYS = ["MON", "TUE", "WED", "THU", "FRI"];
const DAY_LABELS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const HOURS = Array.from({ length: 10 }, (_, i) => i + 8); // 8 AM to 5 PM

const COLORS = [
  { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700", dot: "bg-blue-500" },
  { bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-700", dot: "bg-purple-500" },
  { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700", dot: "bg-emerald-500" },
  { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700", dot: "bg-amber-500" },
  { bg: "bg-rose-50", border: "border-rose-200", text: "text-rose-700", dot: "bg-rose-500" },
  { bg: "bg-cyan-50", border: "border-cyan-200", text: "text-cyan-700", dot: "bg-cyan-500" },
  { bg: "bg-indigo-50", border: "border-indigo-200", text: "text-indigo-700", dot: "bg-indigo-500" },
  { bg: "bg-orange-50", border: "border-orange-200", text: "text-orange-700", dot: "bg-orange-500" },
];

type ScheduleEvent = {
  title: string;
  start: Date;
  end: Date;
};

const getColor = (title: string) => {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COLORS[Math.abs(hash) % COLORS.length];
};

const formatTime = (date: Date) => {
  const h = date.getHours();
  const m = date.getMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${m.toString().padStart(2, "0")} ${ampm}`;
};

const WeeklySchedule = ({ data }: { data: ScheduleEvent[] }) => {
  // Group events by day of week (1=Mon, 5=Fri)
  const eventsByDay: Record<number, ScheduleEvent[]> = {};
  for (const day of [1, 2, 3, 4, 5]) {
    eventsByDay[day] = [];
  }

  data.forEach((event) => {
    const dayOfWeek = event.start.getDay(); // 0=Sun, 1=Mon, ...
    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      eventsByDay[dayOfWeek].push(event);
    }
  });

  // Sort events within each day
  for (const day of Object.keys(eventsByDay)) {
    eventsByDay[Number(day)].sort(
      (a, b) => a.start.getTime() - b.start.getTime(),
    );
  }

  const today = new Date().getDay(); // 0=Sun, 1=Mon...

  return (
    <div className="flex flex-col h-full">
      {/* Header row */}
      <div className="grid grid-cols-[56px_repeat(5,1fr)] border-b border-gray-100">
        <div className="p-2" />
        {DAYS.map((day, idx) => {
          const isToday = idx + 1 === today;
          return (
            <div
              key={day}
              className={`p-2.5 text-center border-l border-gray-100 ${isToday ? "bg-blue-50" : ""}`}
            >
              <p
                className={`text-[10px] font-bold uppercase tracking-wider ${isToday ? "text-blue-600" : "text-gray-400"}`}
              >
                {day}
              </p>
              <p
                className={`text-xs font-medium mt-0.5 ${isToday ? "text-blue-600" : "text-gray-300"}`}
              >
                {DAY_LABELS[idx]}
              </p>
            </div>
          );
        })}
      </div>

      {/* Time grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-[56px_repeat(5,1fr)] relative">
          {/* Time labels + horizontal lines */}
          {HOURS.map((hour) => (
            <div
              key={hour}
              className="col-span-full grid grid-cols-[56px_repeat(5,1fr)] min-h-[60px]"
            >
              <div className="relative pr-2 pt-0">
                <span className="absolute -top-2 right-2 text-[10px] font-medium text-gray-300">
                  {hour > 12 ? hour - 12 : hour}
                  {hour >= 12 ? "PM" : "AM"}
                </span>
              </div>
              {DAYS.map((day, dayIdx) => {
                const dayNum = dayIdx + 1;
                const isToday = dayNum === today;
                const eventsInSlot = eventsByDay[dayNum].filter((e) => {
                  const startH = e.start.getHours();
                  return startH === hour;
                });
                return (
                  <div
                    key={`${hour}-${day}`}
                    className={`border-l border-t border-gray-100 p-0.5 relative ${isToday ? "bg-blue-50/30" : ""}`}
                  >
                    {eventsInSlot.map((event, i) => {
                      const color = getColor(event.title);
                      const durationMin =
                        (event.end.getTime() - event.start.getTime()) /
                        (1000 * 60);
                      const heightPx = Math.max(
                        (durationMin / 60) * 60 - 2,
                        28,
                      );
                      const offsetMin = event.start.getMinutes();
                      const topPx = (offsetMin / 60) * 60;

                      return (
                        <div
                          key={i}
                          className={`absolute left-0.5 right-0.5 ${color.bg} ${color.border} border rounded-md px-1.5 py-1 overflow-hidden cursor-default hover:shadow-sm transition-shadow z-10`}
                          style={{
                            top: `${topPx}px`,
                            height: `${heightPx}px`,
                          }}
                          title={`${event.title}\n${formatTime(event.start)} - ${formatTime(event.end)}`}
                        >
                          <div className="flex items-center gap-1">
                            <div
                              className={`w-1.5 h-1.5 rounded-full ${color.dot} shrink-0`}
                            />
                            <p
                              className={`text-[10px] font-bold ${color.text} truncate leading-tight`}
                            >
                              {event.title}
                            </p>
                          </div>
                          {heightPx > 32 && (
                            <p className="text-[9px] text-gray-400 mt-0.5 pl-2.5 leading-tight">
                              {formatTime(event.start)} -{" "}
                              {formatTime(event.end)}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WeeklySchedule;
