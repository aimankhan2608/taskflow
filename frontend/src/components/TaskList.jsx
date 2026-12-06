
import { MoreHorizontal, CalendarDays } from "lucide-react";

const statusStyles = {
  "In Progress": "bg-blue-500/10 text-blue-400",
  Pending: "bg-amber-500/10 text-amber-400",
  Completed: "bg-emerald-500/10 text-emerald-400",
};

const priorityStyles = {
  High: "text-rose-400",
  Medium: "text-amber-400",
  Low: "text-gray-400",
};

export default function TaskList({ tasks = [] }) {
  if (!tasks.length) {
    return (
      <div className="p-8 text-center text-sm text-gray-400">
        No tasks available.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] text-left">
        <thead>
          <tr className="border-b border-white/[0.06] text-[11px] uppercase text-gray-500">
            <th className="px-4 py-4">Task</th>
            <th className="px-4 py-4">Priority</th>
            <th className="px-4 py-4">Status</th>
            <th className="px-4 py-4">Due Date</th>
            <th className="px-4 py-4">Action</th>
          </tr>
        </thead>

        <tbody>
          {tasks.map((task) => (
            <tr
              key={task.id}
              className="border-b border-white/[0.04] transition hover:bg-white/[0.02]"
            >
              <td className="px-4 py-4">
                <p className="text-sm font-medium">{task.title}</p>
                <p className="mt-1 text-xs text-gray-500">
                  {task.project}
                </p>
              </td>

              <td
                className={`px-4 py-4 text-xs font-medium ${
                  priorityStyles[task.priority] || priorityStyles.Medium
                }`}
              >
                {task.priority}
              </td>

              <td className="px-4 py-4">
                <span
                  className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] ${
                    statusStyles[task.status] || statusStyles.Pending
                  }`}
                >
                  {task.status}
                </span>
              </td>

              <td className="px-4 py-4 text-xs text-gray-400">
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={13} />
                  {task.date}
                </span>
              </td>

              <td className="px-4 py-4">
                <MoreHorizontal size={19} className="text-gray-500" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
