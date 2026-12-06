
import { Clock3, Activity } from "lucide-react";

export default function ActivityFeed({ activities = [] }) {
  if (!activities.length) {
    return (
      <div className="flex min-h-48 flex-col items-center justify-center text-center">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
          <Activity size={21} />
        </div>

        <p className="text-sm font-medium text-white">
          No activity yet
        </p>

        <p className="mt-2 max-w-[220px] text-xs leading-5 text-gray-500">
          Workspace activity will appear here when activity tracking is implemented.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {activities.map((activity, index) => (
        <div key={activity.id} className="flex gap-3">
          <div className="relative">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/15 text-xs font-bold text-indigo-400">
              {activity.initials}
            </div>

            {index !== activities.length - 1 && (
              <div className="absolute left-1/2 top-10 h-7 w-px -translate-x-1/2 bg-white/10" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs leading-5 text-gray-400">
              <span className="font-semibold text-white">
                {activity.name}
              </span>{" "}
              {activity.action}{" "}
              <span className="font-medium text-indigo-400">
                {activity.target}
              </span>
            </p>

            <p className="mt-1 flex items-center gap-1 text-[10px] text-gray-500">
              <Clock3 size={11} />
              {activity.time}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
